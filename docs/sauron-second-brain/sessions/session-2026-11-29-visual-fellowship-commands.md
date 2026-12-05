# Visual Fellowship Commands

Created three project-specific Claude Code commands in the sibling repository at
`C:/Users/IGING/Documents/GitHub/sauron-visual-fellowship/.claude/commands/`:

- `vf-plan-task.md` plans one backlog task without writing files.
- `vf-implement-task.md` implements only the explicitly selected task and follows the
  approved skills, TDD, workspace-isolation, and acceptance-evidence rules.
- `vf-verify-task.md` checks one task against its acceptance criteria and actual evidence.

Each command requires a task ID and disables automatic model invocation. Shared skills remain
under `.agents/skills/`. No `.agents/commands/` or root `commands/` catalog was added. The
project config keeps `init.commands: false`, so Sauron does not install its full generic catalog.

The app has no package manifest or application scripts yet. The verification command reports
missing checks as unavailable instead of guessing commands. No app code, dependency, or app test
was added, and no implementation task was authorized by creating these workflow commands.
