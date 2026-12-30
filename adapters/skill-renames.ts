/**
 * @fileoverview Rewrites skill IDs saved by an older Sauron. The table ships with the
 * package, so an old config can be upgraded without the full rename map.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { parseDocument } from "yaml";

/** The shipped table: old selector to new selector, retired skills, removed containers. */
export interface SkillRenames {
  version: number;
  renames: Readonly<Record<string, string>>;
  retired: Readonly<Record<string, string>>;
  containers: Readonly<Record<string, readonly string[]>>;
}

export interface SkillUpgrade {
  content: string;
  changed: boolean;
  rewritten: { from: string; to: string }[];
  retired: { from: string; replacedBy: string }[];
  containers: { id: string; candidates: readonly string[] }[];
  unknown: string[];
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Reads `config/skill-renames.json` and checks its shape. */
export function loadSkillRenames(sauronRoot: string): SkillRenames {
  const parsed: unknown = JSON.parse(
    fs.readFileSync(path.join(sauronRoot, "config/skill-renames.json"), "utf8"),
  );

  if (
    !record(parsed) ||
    !record(parsed["renames"]) ||
    !record(parsed["retired"]) ||
    !record(parsed["containers"])
  ) {
    throw new Error("Invalid config/skill-renames.json.");
  }

  return parsed as unknown as SkillRenames;
}

/** Top-level folder names that older versions installed and the catalog no longer has. */
export function oldSkillFolderNames(
  table: SkillRenames,
  currentNames: ReadonlySet<string>,
): Set<string> {
  const names = new Set<string>();

  for (const id of [
    ...Object.keys(table.renames),
    ...Object.keys(table.retired),
    ...Object.keys(table.containers),
  ]) {
    const leaf = id.split("/").pop() ?? "";

    if (leaf && !currentNames.has(leaf)) names.add(leaf);
  }

  return names;
}

/**
 * Plans the rewrite of every old ID in the saved skill lists (`skills` and, for an older
 * config, `init.skills`). IDs the catalog already has stay as they are. A removed container
 * is dropped and its replacements are listed for the user to pick. Nothing is written here.
 */
export function planSkillUpgrade(
  raw: string,
  table: SkillRenames,
  catalog: ReadonlySet<string>,
): SkillUpgrade {
  const result: SkillUpgrade = {
    content: raw,
    changed: false,
    rewritten: [],
    retired: [],
    containers: [],
    unknown: [],
  };
  const doc = parseDocument(raw);

  if (doc.errors.length > 0) return result;

  const value: unknown = doc.toJS({ maxAliasCount: 100 });

  if (!record(value)) return result;

  const init = value["init"];
  const lists: { where: string[]; ids: unknown }[] = [
    { where: ["skills"], ids: value["skills"] },
    { where: ["init", "skills"], ids: record(init) ? init["skills"] : undefined },
  ];

  for (const { where, ids } of lists) {
    if (!Array.isArray(ids)) continue;

    const next = new Set<string>();
    let touched = false;

    for (const id of ids) {
      if (typeof id !== "string" || catalog.has(id) || !id.includes("/")) {
        next.add(String(id));
        continue;
      }

      const renamed = table.renames[id];
      const replacement = table.retired[id];
      const candidates = table.containers[id];

      if (renamed !== undefined) {
        next.add(renamed);
        result.rewritten.push({ from: id, to: renamed });
        touched = true;
      } else if (replacement !== undefined) {
        next.add(replacement);
        result.retired.push({ from: id, replacedBy: replacement });
        touched = true;
      } else if (candidates !== undefined) {
        result.containers.push({ id, candidates });
        touched = true;
      } else {
        next.add(id);
        result.unknown.push(id);
      }
    }
    if (touched) doc.setIn(where, [...next].sort());
  }

  if (result.rewritten.length + result.retired.length + result.containers.length > 0) {
    const text = doc.toString();

    result.content = raw.includes("\r\n") ? text.replace(/\n/g, "\r\n") : text;
    result.changed = result.content !== raw;
  }

  return result;
}
