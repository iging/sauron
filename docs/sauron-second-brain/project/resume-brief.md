# Resume Brief

Snapshot: 2026-12-31. Start after [[claude]]. Current source wins over older plans.

## Current truth

- Release scope and migration: [[release-4.0.0]].
- Sauron translates config into instructions and assets for 20 coding runtimes.
- Sauron 5.0.0 is published. Branch `feature/sauron-6-0` holds unreleased 6.0 work, see [[open-items]].
- Phases 0 through 11 are merged. Phase 11 PR #30 merges at 28d9269.
- See [[phase-1-11-review]] for phase coverage and [[status]] for current evidence.
- The catalog has 296 installable skills across 15 departments.
- Native agents: Claude Code, OpenCode, omp, Codex, Copilot. Commands: the first three.
- npm/shell installs require Node 22.0.0 (published 5.0.0 accepts 20.12.0).
- Preserve local edits, four original stashes and the other worktree.

## Small startup read set

1. Read [[status]], [[open-items]], [[working-rules]],
   and [[communication]].
2. Identify the named task and read its row in [[task-file-map]].
3. Check git status and branch. Do not scan all code, skills, history or other worktrees.
4. Read relevant implementation and tests only. Build before tests that import dist.
5. Before stopping, update status, open items, lessons and the current session.

## Next work

- Start with `docs/handoffs/2026-12-31-sauron-6-landing-and-graph.md`.
- Sauron 6.0 is not released. Its remaining steps are in [[open-items]] and [[release-and-publish]].
- Real terminal, runtime, plugin, and Eye real-file checks stay explicit in [[open-items]].
- Older one-minor-at-a-time plans and their release numbers are superseded.
