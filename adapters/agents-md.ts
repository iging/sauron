/**
 * @fileoverview Shared AGENTS.md core adapter.
 *
 * Root `AGENTS.md` is the cross-tool instruction standard read by Codex, Cursor,
 * GitHub Copilot, Windsurf, Cline, OpenCode, Kiro, Zed, CodeBuddy, Pi, and omp.
 * Also emits the shared `.agents/skills/` scaffold README and the
 * `.agents/anti-patterns.md` reference when the source document is available.
 */

import {
  formatCavemanSection,
  type RuntimeAdapter,
  type TranspileContext,
  type TranspileOutput,
} from "./types.js";

/** True when a non-empty anti-patterns reference document was loaded. */
function hasAntiPatternsDoc(
  context: TranspileContext,
): context is TranspileContext & { antiPatternsDoc: string } {
  return (context.antiPatternsDoc ?? "").trim().length > 0;
}

/**
 * Adapter compiling Sauron Intermediate Representation into the shared
 * AGENTS.md standard plus the `.agents/` folder scaffold.
 */
export class AgentsMdAdapter implements RuntimeAdapter {
  /** Runtime identifier for the shared AGENTS.md core. */
  public readonly id = "agents-md";
  /** Display name for the shared AGENTS.md core. */
  public readonly name = "AGENTS.md (shared)";
  /** Target files managed by this adapter. */
  public readonly targetFiles = [
    "AGENTS.md",
    ".agents/skills/README.md",
    ".agents/anti-patterns.md",
  ];

  /**
   * Compiles context into AGENTS.md, the skills README, and the anti-patterns reference.
   *
   * @param context - Universal transpile context.
   * @returns Output artifacts; `.agents/anti-patterns.md` is omitted when no source doc is loaded.
   */
  public transpile(context: TranspileContext): TranspileOutput[] {
    const outputs: TranspileOutput[] = [
      {
        relativePath: "AGENTS.md",
        content: this.renderAgentsMd(context),
        format: "markdown",
        userOwned: true,
      },
      {
        relativePath: ".agents/skills/README.md",
        content: this.renderSkillsReadme(),
        format: "markdown",
      },
    ];

    if (hasAntiPatternsDoc(context)) {
      outputs.push({
        relativePath: ".agents/anti-patterns.md",
        content: `<!-- Managed by Sauron v${context.version} from references/anti-patterns.md. -->\n\n${context.antiPatternsDoc}`,
        format: "markdown",
      });
    }

    return outputs;
  }

  private renderAgentsMd(context: TranspileContext): string {
    const install = context.claudeInstall;
    const fellowship =
      install === undefined ||
      install.agents === "fellowship" ||
      install.agents === "both";
    const commands = context.commands ?? [];
    const lines: string[] = [
      "<!--",
      "  AGENTS.md: shared agent instructions standard (https://agents.md).",
      "  Read by Codex, Cursor, GitHub Copilot, Windsurf, Cline, OpenCode, Kiro, Zed, CodeBuddy, Pi, and omp.",
      "-->",
      "",
      `# ${context.projectName}`,
      "",
      "<!--",
      "  For the project owner: this file is yours. Sauron does not overwrite it after you",
      "  change it. Add the stack, build commands, code style, folder rules, and boundaries.",
      "  The `generate-agent-config` skill can draft them from your code.",
      "-->",
      "",
    ];

    if (context.knowledgeWikiPath) {
      lines.push(
        "Knowledge wiki: read [" +
          context.knowledgeWikiPath +
          "](" +
          context.knowledgeWikiPath +
          ") for persistent, source-linked knowledge.",
        "",
      );
    }
    if (commands.length > 0) {
      lines.push("## Commands", "");
      for (const { label, command } of commands) {
        lines.push(`- ${label}: \`${command}\``);
      }
      lines.push("");
    }
    lines.push(
      "## Sauron",
      "",
      "- Shared Agent Skills live in `.agents/skills/<name>/SKILL.md`. See `.agents/skills/README.md`.",
    );
    if (hasAntiPatternsDoc(context)) {
      lines.push(
        "- Read `.agents/anti-patterns.md` before planning non-trivial work.",
      );
    }
    if (fellowship) {
      const slash = install?.commands ?? true;
      for (const agent of context.fellowship) {
        const invoke = slash
          ? agent.slashCommand
          : `@${agent.slashCommand.replace(/^\//, "")}`;
        lines.push(`- **${agent.name}** (\`${invoke}\`): ${agent.role}`);
      }
    }
    lines.push("", ...formatCavemanSection("##", context.cavemanMode));

    return lines.join("\n");
  }

  private renderSkillsReadme(): string {
    return [
      "# .agents/skills",
      "",
      "Shared Agent Skills folder (https://agentskills.io). Each skill is a folder containing a `SKILL.md`.",
      "",
      "## Format",
      "",
      "```text",
      ".agents/skills/<name>/SKILL.md",
      "```",
      "",
      "`SKILL.md` starts with YAML frontmatter holding `name` (must match the folder name) and `description` (what the skill does and when to use it), followed by Markdown instructions:",
      "",
      "```markdown",
      "---",
      "name: my-skill",
      "description: One sentence on what this skill does and when to use it.",
      "---",
      "",
      "# My Skill",
      "",
      "Step-by-step instructions.",
      "```",
      "",
      "## Runtimes Reading This Folder",
      "",
      "- Verified: Cursor, GitHub Copilot, Windsurf, Gemini CLI, omp.",
      "<!-- unverified: Codex and Pi docs reference .agents/skills but discovery is not confirmed -->",
      "- Unverified: Codex, Pi.",
      "",
      "## Adding a Skill",
      "",
      "- Run `sauron add <skill>` to install a Sauron skill into `.agents/skills/<skill>/SKILL.md`.",
      "- Or create `.agents/skills/<name>/SKILL.md` by hand using the format above.",
      "",
    ].join("\n");
  }
}
