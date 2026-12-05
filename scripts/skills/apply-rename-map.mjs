// @ts-check
/**
 * One-time migration: moves skill folders per rename-map.json and rewrites references.
 * Dry run by default. Pass --apply to change files. Never deletes: removed router
 * hubs move to the backup folder given by --backup=<dir>.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

/** @typedef {{ from: string, to: string, oldName: string, newName: string }} SkillEntry */
/** @typedef {SkillEntry & { replacedBy: string }} RetiredEntry */
/** @typedef {{ remove: string[], skills: SkillEntry[], retire: RetiredEntry[] }} RenameMap */
/** @typedef {SkillEntry & { src: string, dst: string }} Move */

const APPLY = process.argv.includes("--apply");
const backupArg = process.argv.find((a) => a.startsWith("--backup="));
const BACKUP = backupArg
  ? path.resolve(backupArg.slice("--backup=".length))
  : "";
// The map is a repository file written for this script.
const MAP = /** @type {RenameMap} */ (
  JSON.parse(fs.readFileSync("scripts/skills/rename-map.json", "utf8"))
);

/** @param {string} p */
const posix = (p) => p.split(path.sep).join("/");
const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  ".sauron",
  "worktrees",
  ".staging",
]);
const SKIP_PATHS = [
  "docs/audits",
  "docs/handoffs",
  "docs/sauron-second-brain/sessions",
  "scripts/skills",
  "tests/fixtures",
  "CHANGELOG.md",
];
const TEXT = /\.(md|mjs|js|ts|json|ya?ml|toml|mdc|sh|ps1|txt)$/i;
// Root agent rule files have no extension.
const BARE = /^\.[a-z]+rules$/i;

/**
 * @param {string} dir
 * @param {string[]} [out]
 * @returns {string[]}
 */
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = posix(path.join(dir, entry.name));
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(full, out);
    } else out.push(full);
  }
  return out;
}

/** @type {Move[]} */
const moves = MAP.skills
  .filter((e) => e.from !== e.to)
  .map((e) => ({ ...e, src: `skills/${e.from}`, dst: `skills/${e.to}` }));
// Every mapped folder, longest first, for resolving where a file ends up.
const byDepth = [...MAP.skills].sort((a, b) => b.from.length - a.from.length);

/**
 * New location of an old repository path. Unmapped paths stay where they are.
 * @param {string} oldPath
 * @returns {string}
 */
function relocate(oldPath) {
  for (const e of byDepth) {
    const src = `skills/${e.from}`;
    if (oldPath === src || oldPath.startsWith(`${src}/`)) {
      return `skills/${e.to}${oldPath.slice(src.length)}`;
    }
  }
  return oldPath;
}

const oldFiles = walk(".").map((f) => f.replace(/^\.\//, ""));
const oldSet = new Set(oldFiles);
/** @type {Set<string>} */
const oldDirs = new Set();
for (const f of oldFiles) {
  for (let d = path.posix.dirname(f); d !== "."; d = path.posix.dirname(d))
    oldDirs.add(d);
}

// Old slash command and old name, per skill, read before anything moves.
const commandFiles = new Set(
  ["commands", ".claude/commands"].flatMap((d) =>
    fs.existsSync(d)
      ? fs.readdirSync(d).map((f) => f.replace(/\.md$/, ""))
      : [],
  ),
);
/** @type {Map<string, { to: string, length: number }>} */
const commandMap = new Map();
/** @type {Map<string, string>} */
const nameMap = new Map();
for (const e of [...MAP.skills, ...MAP.retire]) {
  const replacedBy = "replacedBy" in e ? String(e.replacedBy) : "";
  const target = replacedBy
    ? path.posix.basename(replacedBy).replace(/^\d\d-/, "")
    : e.newName;
  const file = replacedBy
    ? path.join(BACKUP, "retired", path.posix.basename(e.from), "SKILL.md")
    : `skills/${e.from}/SKILL.md`;
  if (e.oldName.includes("-") && e.oldName !== target)
    nameMap.set(e.oldName, target);
  if (!fs.existsSync(file)) continue;
  const found = /^triggerCommand:\s*["']?(\/[^\n"']+?)["']?\s*$/m.exec(
    fs.readFileSync(file, "utf8"),
  );
  const old = found?.[1]?.trim();
  if (!old || old === `/${target}` || commandFiles.has(old.slice(1))) continue;
  // Shared commands belong to the suite root, whose folder is the shortest path.
  const prev = commandMap.get(old);
  if (!prev || e.from.length < prev.length)
    commandMap.set(old, { to: `/${target}`, length: e.from.length });
}

// Full paths, including router paths that omitted the department segment.
/** @type {[string, string][]} */
const pathPairs = [];
for (const e of MAP.skills)
  pathPairs.push([`skills/${e.from}`, `skills/${e.to}`]);
for (const e of MAP.retire)
  pathPairs.push([
    `skills/${e.from}`,
    `skills/${e.replacedBy.length ? (MAP.skills.find((s) => s.from === e.replacedBy || s.to === e.replacedBy)?.to ?? e.replacedBy) : e.from}`,
  ]);
/** @type {[string, string][]} */
const shortPaths = [
  ["career-and-job-search", "workflow/career-and-job-search"],
  ["content-and-growth", "workflow/content-and-growth"],
  ["mobile-react-native", "frontend/mobile-react-native"],
];
for (const [short, full] of shortPaths) {
  for (const e of MAP.skills) {
    if (e.from === full || e.from.startsWith(`${full}/`)) {
      pathPairs.push([
        `skills/${short}${e.from.slice(full.length)}`,
        `skills/${e.to}`,
      ]);
    }
  }
}
pathPairs.sort((a, b) => b[0].length - a[0].length);
/** @param {string} s */
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pathRe = new RegExp(
  `(${pathPairs.map(([from]) => escapeRe(from)).join("|")})(?![A-Za-z0-9_-])`,
  "g",
);
const pathLookup = new Map(pathPairs);

/**
 * Rewrites relative paths that point at a moved file or folder.
 * @param {string} text
 * @param {string} oldFile
 * @param {string} newFile
 * @returns {string}
 */
function rewriteRelative(text, oldFile, newFile) {
  return text.replace(
    /(\]\(|`|")((?:\.\.?\/)*[A-Za-z0-9_][A-Za-z0-9_.-]*(?:\/[A-Za-z0-9_.-]+)*\/?|(?:\.\.\/)+[A-Za-z0-9_./-]+)(?=[)#`"])/g,
    (
      /** @type {string} */ all,
      /** @type {string} */ open,
      /** @type {string} */ target,
    ) => {
      if (target.startsWith("skills/") || !target.includes("/")) return all;
      const slash = target.endsWith("/") ? "/" : "";
      const bare = target.replace(/\/$/, "");
      const resolved = path.posix.normalize(
        path.posix.join(path.posix.dirname(oldFile), bare),
      );
      if (!oldSet.has(resolved) && !oldDirs.has(resolved)) return all;
      const moved = relocate(resolved);
      let next = path.posix.relative(path.posix.dirname(newFile), moved) || ".";
      if (target.startsWith("./") && !next.startsWith(".")) next = `./${next}`;
      return next === bare ? all : `${open}${next}${slash}`;
    },
  );
}

/**
 * @param {string} text
 * @param {string} oldFile
 * @param {string} newFile
 * @returns {string}
 */
function rewrite(text, oldFile, newFile) {
  let out = rewriteRelative(text, oldFile, newFile);
  out = out.replace(pathRe, (m) => pathLookup.get(m) ?? m);
  for (const [old, { to }] of commandMap) {
    out = out.replace(
      new RegExp(
        `(?<![A-Za-z0-9_./-])${escapeRe(old)}(?![A-Za-z0-9_/-])(?! (?:generator|report|configuration|mentor|description))`,
        "g",
      ),
      to,
    );
  }
  if (/^(skills|docs|commands|\.claude)\//.test(newFile)) {
    for (const [old, to] of nameMap)
      out = out.replaceAll(`\`${old}\``, `\`${to}\``);
  }
  const entry = MAP.skills.find((e) => newFile === `skills/${e.to}/SKILL.md`);
  if (entry && entry.from !== entry.to) {
    const department = entry.to.split("/")[0];
    out = out.replace(
      /^(﻿?---\r?\n[\s\S]*?\r?\n---)/,
      (/** @type {string} */ front) =>
        front
          .replace(/^name:[^\r\n]*/m, `name: ${entry.newName}`)
          .replace(
            /^triggerCommand:[^\r\n]*/m,
            `triggerCommand: /${entry.newName}`,
          )
          .replace(/^department:[^\r\n]*/m, `department: ${department}`),
    );
  }
  return out;
}

/**
 * @param {string} from
 * @param {string} to
 */
function move(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (fs.existsSync(to)) {
    // The destination folder can exist already as an empty stage folder.
    fs.rmdirSync(to);
  }
  fs.renameSync(from, to);
}

/**
 * Removes empty folders. rmdir fails on a folder with content, so nothing is lost.
 * @param {string} dir
 */
function pruneEmpty(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) pruneEmpty(path.join(dir, entry.name));
  }
  if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
}

// Files left behind in removed hubs must only be the hub's own files.
const mappedRoots = [...MAP.skills, ...MAP.retire].map(
  (e) => `skills/${e.from}/`,
);
const stray = oldFiles.filter(
  (f) =>
    MAP.remove.some((r) => f.startsWith(`skills/${r}/`)) &&
    !mappedRoots.some((r) => f.startsWith(r)) &&
    !MAP.remove.some((r) => f === `skills/${r}/SKILL.md`),
);
if (stray.length > 0) {
  console.log(`Unmapped files in removed hubs:\n${stray.join("\n")}`);
  process.exit(1);
}
console.log(
  `moves ${moves.length} commands ${commandMap.size} names ${nameMap.size}`,
);
if (!APPLY) {
  const changed = oldFiles.filter((f) => {
    if (
      !(TEXT.test(f) || BARE.test(f)) ||
      SKIP_PATHS.some((s) => f.startsWith(s))
    )
      return false;
    const text = fs.readFileSync(f, "utf8");
    return rewrite(text, f, relocate(f)) !== text;
  });
  console.log(`files to rewrite ${changed.length}`);
  console.log(
    [...commandMap]
      .slice(0, 12)
      .map(([o, v]) => `${o} -> ${v.to}`)
      .join("\n"),
  );
  process.exit(0);
}
if (!BACKUP) throw new Error("--apply needs --backup=<dir>");

const STAGE = "skills/.staging";
const slot = new Map(moves.map((m, i) => [m, `${STAGE}/${i}`]));
// All out deepest first, then all back shallowest first. A child can belong to
// another department than its parent, so the whole set moves as one step.
for (const m of [...moves].sort((a, b) => b.src.length - a.src.length)) {
  move(m.src, slot.get(m) ?? "");
}
for (const m of [...moves].sort((a, b) => a.dst.length - b.dst.length)) {
  move(slot.get(m) ?? "", m.dst);
}
const missing = moves.filter((m) => !fs.existsSync(`${m.dst}/SKILL.md`));
if (missing.length > 0) {
  throw new Error(
    `Missing after move: ${missing.map((m) => m.dst).join(", ")}`,
  );
}
console.log(`moved ${moves.length}`);
for (const hub of MAP.remove) {
  const file = `skills/${hub}/SKILL.md`;
  const target = path.join(BACKUP, "removed-hubs", hub, "SKILL.md");
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(file, target);
  fs.unlinkSync(file);
}
pruneEmpty("skills");

let count = 0;
for (const oldFile of oldFiles) {
  if (!(TEXT.test(oldFile) || BARE.test(oldFile))) continue;
  if (SKIP_PATHS.some((s) => oldFile.startsWith(s))) continue;
  const newFile = relocate(oldFile);
  if (!fs.existsSync(newFile)) continue;
  const text = fs.readFileSync(newFile, "utf8");
  const next = rewrite(text, oldFile, newFile);
  if (next !== text) {
    fs.writeFileSync(newFile, next);
    count += 1;
  }
}
console.log(`rewrote ${count} files`);
