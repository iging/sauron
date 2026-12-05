/**
 * @fileoverview Facts the CLI can read from a project without guessing.
 * Used for the instruction files the user owns. No barrel files.
 */

import * as fs from "node:fs";
import * as path from "node:path";

/** One command the project really defines. */
export interface ProjectCommand {
  /** Short label such as Build or Test. */
  label: string;
  /** Shell command to run. */
  command: string;
}

/** Only these package scripts are listed. Script bodies are never copied. */
const SCRIPT_LABELS: readonly (readonly [string, string])[] = [
  ["dev", "Develop"],
  ["build", "Build"],
  ["test", "Test"],
  ["lint", "Lint"],
  ["typecheck", "Typecheck"],
];

const LOCKFILE_RUNNERS: readonly (readonly [string, string])[] = [
  ["pnpm-lock.yaml", "pnpm"],
  ["yarn.lock", "yarn"],
  ["bun.lock", "bun"],
  ["bun.lockb", "bun"],
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Reads runnable commands from `package.json`.
 *
 * @param workspaceRoot - Project directory.
 * @returns Commands that exist, or an empty list when there is no readable manifest.
 */
export function readProjectCommands(workspaceRoot: string): ProjectCommand[] {
  const manifest = path.join(workspaceRoot, "package.json");

  if (!fs.existsSync(manifest)) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(manifest, "utf8"));
  } catch (error) {
    if (error instanceof SyntaxError) return [];
    throw error;
  }

  if (!isRecord(parsed) || !isRecord(parsed["scripts"])) return [];

  const scripts = parsed["scripts"];
  const runner =
    LOCKFILE_RUNNERS.find(([file]) =>
      fs.existsSync(path.join(workspaceRoot, file)),
    )?.[1] ?? "npm";

  return SCRIPT_LABELS.filter(
    ([script]) => typeof scripts[script] === "string",
  ).map(([script, label]) => ({ label, command: `${runner} run ${script}` }));
}
