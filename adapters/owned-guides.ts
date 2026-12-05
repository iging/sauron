/**
 * @fileoverview Instruction files the project owner may edit freely.
 * Sauron writes them without managed markers. No barrel files.
 */

/** Runtime instruction files besides AGENTS.md, CLAUDE.md, and GEMINI.md. */
const RUNTIME_GUIDES: ReadonlySet<string> = new Set([
  ".adalrules",
  ".cline/rules/sauron.md",
  ".codebuddy/rules/sauron.md",
  ".cursor/rules/sauron.mdc",
  ".github/copilot-instructions.md",
  ".github/instructions/sauron.instructions.md",
  ".hermesrules",
  ".kimi/prompt.md",
  ".kiro/steering/sauron.md",
  ".rules",
  ".trae/rules/project_rules.md",
  ".windsurf/rules/sauron.md",
  "QWEN.md",
]);

/** Every user-owned instruction file, used for notices. */
export const OWNED_GUIDE_PATHS: readonly string[] = [
  "AGENTS.md",
  "CLAUDE.md",
  "GEMINI.md",
  ...RUNTIME_GUIDES,
];

/** Hidden from agents that strip comments, and plain to a human reader. */
export const OWNER_NOTE =
  "<!-- For the project owner: this file is yours. Sauron does not overwrite it after you change it. -->";

const VERSION_BANNER =
  /^(> )?((Managed|Generated|Configured) by Sauron|Sauron [A-Za-z ]*v\d).*$/;

/** Removes headings that have nothing under them. */
function dropEmptySections(lines: readonly string[]): string[] {
  const level = (line: string): number => /^(#{2,}) /.exec(line)?.[1]?.length ?? 0;

  return lines.filter((line, index) => {
    const own = level(line);

    if (own === 0) return true;

    const next = lines.slice(index + 1).find((entry) => entry.trim() !== "");

    return next !== undefined && (level(next) === 0 || level(next) > own);
  });
}

/**
 * Turns a generated runtime instruction file into a user-owned one.
 *
 * @param relativePath - Output path relative to the workspace root.
 * @param content - Rendered adapter content.
 * @returns Owned content, or null when the path is not a runtime guide.
 */
export function toOwnedGuide(
  relativePath: string,
  content: string,
): string | null {
  if (!RUNTIME_GUIDES.has(relativePath)) return null;

  const kept = dropEmptySections(
    content.split("\n").filter((line) => !VERSION_BANNER.test(line)),
  )
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\s+$/, "");

  return `${kept}\n\n${OWNER_NOTE}\n`;
}
