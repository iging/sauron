# Visual Fellowship Progress Report

Added the Claude Code shortcut at
`C:/Users/IGING/Documents/GitHub/sauron-visual-fellowship/.claude/commands/progress-report.md`.
It reads the existing progress-report, commit-message, PR-description, and writing skills from
the project's shared `.agents/skills/` tree. It writes `progress-report-result.md` only when
that target does not already exist.

Added shared `AGENTS.md` guidance so Sauron-aware agents use the same installed skills when the
user requests a progress report. The `/progress-report` shortcut remains Claude-specific.
Codex and other shared-core agents use the portable skill paths rather than a Claude command.

The Visual Fellowship repository has no Git commit baseline yet. The command requires an
explicit path scope in that state, and describes current contents without claiming historical
progress. It excludes sensitive local files and never stages, commits, pushes, or opens PRs.

No application code, dependencies, or app tests were added. Validation covered the command
frontmatter, referenced skill paths, shared instruction placement, and output-file guard.
