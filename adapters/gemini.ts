/**
 * @fileoverview Gemini adapter generating GEMINI.md and the .gemini/ scaffold for Google Gemini CLI and Code Assist.
 */

import {
  type RuntimeAdapter,
  type TranspileContext,
  type TranspileOutput,
} from "./types.js";

/** README describing the `.gemini/` project scaffold. */
const GEMINI_README = [
  "# .gemini/",
  "",
  "> Governed by Sauron. Project-level configuration for Gemini CLI.",
  "",
  "## Contents",
  "",
  "- `settings.json`: project settings. `context.fileName` makes Gemini CLI load both `GEMINI.md` and `AGENTS.md` as context files.",
  "- `skills/`: project skills. Each skill is a folder containing a `SKILL.md` file with `name` and `description` YAML frontmatter.",
  "",
  "## Skills Alias",
  "",
  "Gemini CLI also discovers skills in `.agents/skills/`, an alias of `.gemini/skills/`. Prefer `.agents/skills/` to share skills with other runtimes.",
  "",
  "## Adding a Context File",
  "",
  "Add the file name to `context.fileName` in `settings.json`. Gemini CLI loads matching files hierarchically from the project root and subdirectories.",
  "",
  "## Antigravity Note",
  "",
  "On 2026-06-18 the Gemini CLI free tier was replaced by Antigravity CLI. Paid Gemini CLI tiers still read this folder.",
  "",
  "## Official Docs",
  "",
  "- https://geminicli.com/docs/cli/gemini-md",
  "- https://geminicli.com/docs/cli/skills",
  "",
].join("\n");

/**
 * Adapter compiling Sauron Intermediate Representation into Google Gemini CLI instructions.
 * Emits `GEMINI.md` following Gemini CLI context discovery standards.
 */
export class GeminiAdapter implements RuntimeAdapter {
  /** Runtime identifier for Gemini. */
  public readonly id = "gemini";
  /** Display name for Gemini. */
  public readonly name = "Gemini";
  /** Target files managed by this adapter. */
  public readonly targetFiles = [
    "GEMINI.md",
    ".gemini/settings.json",
    ".gemini/README.md",
  ];

  /**
   * Compiles context into GEMINI.md markdown instructions.
   *
   * @param _context - Unused. Shared facts live in AGENTS.md.
   * @returns GEMINI.md, .gemini/settings.json, and .gemini/README.md outputs.
   */
  public transpile(_context: TranspileContext): TranspileOutput[] {
    const lines: string[] = [
      "# GEMINI.md",
      "",
      "Shared project instructions live in `AGENTS.md`. Gemini CLI loads both files, as set in `.gemini/settings.json`.",
      "",
      "<!--",
      "  For the project owner: this file is yours. Sauron does not overwrite it after you",
      "  change it. Add instructions that apply to Gemini only.",
      "-->",
      "",
    ];

    return [
      {
        relativePath: "GEMINI.md",
        content: lines.join("\n"),
        format: "markdown",
        userOwned: true,
      },
      {
        relativePath: ".gemini/settings.json",
        content:
          JSON.stringify(
            { context: { fileName: ["GEMINI.md", "AGENTS.md"] } },
            null,
            2,
          ) + "\n",
        format: "json",
      },
      {
        relativePath: ".gemini/README.md",
        content: GEMINI_README,
        format: "markdown",
      },
    ];
  }
}
