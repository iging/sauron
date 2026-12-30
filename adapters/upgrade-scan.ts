/**
 * @fileoverview Read-only checks `sauron upgrade` reports after an older install:
 * skill folders left behind by a rename, guide files holding text a previous version
 * wrote, and context folders from the old layout. Only the prune step writes, and it
 * goes through ConflictManager, so edited files stay and every removal keeps a backup.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { ConflictManager } from "./conflict-manager.js";

const SKILL_BASES = [".agents/skills", ".claude/skills"] as const;
const GUIDES = ["AGENTS.md", "CLAUDE.md", "GEMINI.md"] as const;
const OLD_CONTEXT = [
  "context/core-domains",
  "context/engineering-loop",
  "context/software-engineering",
] as const;

export interface StaleFolder {
  /** Folder relative to the project, with forward slashes. */
  folder: string;
  /** Tracked files inside it that Sauron still owns. */
  files: string[];
}

export interface UpgradeScan {
  stale: StaleFolder[];
  /** Folders that look stale but hold edited files, so they stay. */
  keptEdited: string[];
  /** Guide files that still carry text or markers written by an older Sauron. */
  oldGuides: string[];
  /** Folders of the old context layout that exist in the project. */
  oldContext: string[];
  /** Documents that still name a skill folder by its old path. */
  oldReferences: { file: string; count: number }[];
}

function listFiles(root: string, rel: string): string[] {
  const out: string[] = [];

  for (const entry of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
    const child = `${rel}/${entry.name}`;

    if (entry.isDirectory()) out.push(...listFiles(root, child));
    else if (entry.isFile()) out.push(child);
  }

  return out;
}

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  ".sauron",
  ".obsidian",
  ".agents",
  ".codex",
  "dist",
]);

/** Markdown files that name a skill by its old installed path, such as `.agents/skills/old-name`. */
function findOldReferences(
  root: string,
  oldFolderNames: ReadonlySet<string>,
): { file: string; count: number }[] {
  if (oldFolderNames.size === 0) return [];

  // Skill folder names hold only letters, digits, and hyphens, so no escaping is needed.
  const names = [...oldFolderNames]
    .filter((name) => /^[A-Za-z0-9-]+$/.test(name))
    .join("|");
  const pattern = new RegExp(
    `\\.(?:agents|claude)/skills/(?:${names})(?![A-Za-z0-9-])`,
    "g",
  );
  const found: { file: string; count: number }[] = [];
  const walk = (rel: string): void => {
    for (const entry of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
      const child = rel === "" ? entry.name : `${rel}/${entry.name}`;

      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name) || child === ".claude/skills") continue;
        walk(child);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        const count = (fs.readFileSync(path.join(root, child), "utf8").match(pattern) ?? []).length;

        if (count > 0) found.push({ file: child, count });
      }
    }
  };

  walk("");

  return found.sort((a, b) => a.file.localeCompare(b.file));
}

/** Looks for leftovers of an older install. Nothing is written. */
export function scanUpgrade(
  root: string,
  oldFolderNames: ReadonlySet<string>,
): UpgradeScan {
  const manager = new ConflictManager(root);
  const tracked = new Map(
    manager
      .loadManifest()
      .managedFiles.map((file) => [file.path.replaceAll("\\", "/"), file]),
  );
  const scan: UpgradeScan = {
    stale: [],
    keptEdited: [],
    oldGuides: [],
    oldContext: [],
    oldReferences: [],
  };

  for (const base of SKILL_BASES) {
    if (!fs.existsSync(path.join(root, base))) continue;

    for (const entry of fs.readdirSync(path.join(root, base), { withFileTypes: true })) {
      if (!entry.isDirectory() || !oldFolderNames.has(entry.name)) continue;

      const folder = `${base}/${entry.name}`;
      const files = listFiles(root, folder);
      const own = files.filter((file) => tracked.has(file));

      // A folder Sauron never tracked is the user's own. It is never touched.
      if (own.length === 0) continue;

      const unchanged = own.every((file) => {
        const record = tracked.get(file);

        return (
          record !== undefined &&
          record.merged !== true &&
          record.checksum ===
            manager.computeChecksum(fs.readFileSync(path.join(root, file), "utf8"))
        );
      });

      if (unchanged) scan.stale.push({ folder, files: own });
      else scan.keptEdited.push(folder);
    }
  }
  // A folder that still exists, such as one you added by hand, is a valid path.
  scan.oldReferences = findOldReferences(
    root,
    new Set(
      [...oldFolderNames].filter(
        (name) =>
          !SKILL_BASES.some((base) => fs.existsSync(path.join(root, base, name))),
      ),
    ),
  );
  for (const guide of GUIDES) {
    const file = path.join(root, guide);

    if (!fs.existsSync(file)) continue;
    if (/^> (Governed|Managed) by Sauron v|<!-- sauron:start/m.test(fs.readFileSync(file, "utf8"))) {
      scan.oldGuides.push(guide);
    }
  }
  for (const folder of OLD_CONTEXT) {
    if (fs.existsSync(path.join(root, folder))) scan.oldContext.push(folder);
  }
  if (fs.existsSync(path.join(root, "projects"))) {
    for (const entry of fs.readdirSync(path.join(root, "projects"), { withFileTypes: true })) {
      const folder = `projects/${entry.name}/context`;

      if (entry.isDirectory() && fs.existsSync(path.join(root, folder))) {
        scan.oldContext.push(folder);
      }
    }
  }

  return scan;
}

/**
 * Removes the stale folders found by `scanUpgrade`. Each file is retired through
 * ConflictManager, which keeps a backup and drops it from the manifest.
 */
export function pruneStale(
  root: string,
  stale: readonly StaleFolder[],
  dryRun: boolean,
): { removed: number; backups: string[] } {
  const manager = new ConflictManager(root);
  const backups: string[] = [];
  let removed = 0;

  manager.beginBatch();
  try {
    for (const { files } of stale) {
      for (const file of files) {
        const done = manager.retireFile(file, "upgrade", dryRun);

        if (done?.action === "removed" || done?.action === "simulated") removed++;
        if (done?.backupPath) backups.push(done.backupPath);
      }
    }
  } finally {
    manager.endBatch();
  }
  if (!dryRun) {
    for (const { files } of stale) {
      for (const file of files) manager.pruneEmptyParents(file);
    }
  }

  return { removed, backups };
}
