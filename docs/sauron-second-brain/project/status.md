# Status

Updated: 2026-12-31. Current sources: [[phase-1-11-review]] and [[open-items]].

## Current work

- 2026-12-31: the landing page has new depth, scroll motion, a tool picker, and the eye cursor, merged as landing PR 4 from
  `feat/landing-redesign`. Its checks, build, and six screen widths pass. The backup is
  `sauron-backup-2026-12-04/landing-before-depth-2026-12-31/`.
- 2026-12-31: full handoff for the 6.0 work, the landing redesign, and the graph page is in
  `docs/handoffs/2026-12-31-sauron-6-landing-and-graph.md`. After it, Theme C was merged by hand and all 6.0
  work was committed by theme on `feature/sauron-6-0` for one pull request. Version is still 5.0.0.
- 2026-12-30: the `sauron graph` page is redesigned as a slow 3D incursion in
  `scripts/graph/incursion/`, with four original guardians, on feature/sauron-6-0.
  The hold has an open gap, towers break on impact, and the guardians fly with real limits. 454 tests pass.
- 2026-12-30: old details corrected across guides, agent files, project specs, and core skill notes,
  on feature/sauron-6-0.
- 2026-12-06: 6.0 work on feature/sauron-6-0. Done: Node 22 minimum,
  `add` saves the skill, `upgrade` rewrites skill IDs and reports leftovers (`--prune`), `context.dir`,
  `context check`, doctor mention. 431 tests pass. Theme C (schemas, `status --json`) was built in a separate
  worktree.
- 2026-12-05: sauron-ai 5.0.0 is published. After it, the context skills moved to a flat
  docs/context/ in the user's project (uncommitted, breaking). The context/ files stay as their
  basis and now ship with the package.
- 2026-12-05: the skills rename, user-owned instruction files, and new skills are
  merged to main and prepared as 5.0.0. Build, typecheck, doc check, and
  394 tests pass. Check the npm registry for the publish state.
- The 4.0.0 candidate and exact npm tarball pass build, typecheck, doc gates, 373 tests,
  and installed CLI smoke. npm latest is 4.0.0. Registry integrity matches the tested tarball.
  Fresh npm install and status pass after cached 404 expiry. GitHub tag v4.0.0 is live.

- Release scope and migration: [[release-4.0.0]].
- Phases 0 through 11 are merged. Phase 11 PR #30 merges at 28d9269.
- The second-brain follow-up records implementation and verification evidence.
- 4.0.0 distribution uses npm, Docker and the existing harness archive.
- Adapter spacing/comments remain preserved, with earlier syntax/comment equivalence checks.
- Runtime matrix, landing advisor drift, catalog overcount and Docker naming are fixed.
- Public startup docs, CLI help and current vault plans match the approved 4.0.0 scope.
- The old minor-release queue is superseded. Eye additions are implemented, not parked.
- The Phase 11 PR passed its hosted checks. Current CI targets Node 20, 22 and 24.
- Phase 12 documentation readiness advances. Actual release, version bump and publish wait.

## Verification

- Build, typecheck, strict CLI checkJs and doc gate pass.
- All 384 tests pass on Node 20, 22 and 24, with no skips.
- Landing catalog equals all 248 canonical YAML entries. Three regression tests pass.
- Landing typecheck, lint and production static export pass locally.
- Thirty selected product documentation files have no missing local Markdown link targets.
- Nine current vault notes have no missing wiki-note targets.
- Both exact vis-network 10.1.5 CDN asset URLs return 200.
- Docker Compose config validates project sauron-ai and image sauron-ai:local.
- Docker build/status pass. The supplied log shows 1.31 MB transferred. Local status rerun passes.
- PowerShell and Git Bash save/reload 11 selected skills. Decline/cancel checks write nothing.
- Claude plugin installs/enables in isolated state. OpenCode discovers fixture agents.
- npm pack preview excludes protected state, vault, handoffs and local notes.

## Next signal

Read [[open-items]] for manual runtime and Eye checks and release decisions.
Session evidence: [[session-2026-11-09-phase-11-winget]].
Published release history: [[release-and-publish]], [[history-releases-and-init]].

## Visual Fellowship planning

- The approved architecture context now supports staged implementation after explicit user authorization. E-01 to E-13 gate their owning capability or release claim instead of blocking all foundation work.
- The working stack is Electron, React and TypeScript, Vite through electron-vite, Tailwind CSS v4, Canvas 2D, and electron-builder packaging. Vitest and Playwright are the test defaults. E-02 must verify the secure Electron automation harness.
- The CSS unit and responsive policy uses rem-based UI tokens, content-aware layout, selective px, and separate 200 percent text and display-scale checks. See the Visual Fellowship Design System.
- Prompt Master stays task-intake guidance. It does not add runtime brief normalization to the MVP.
- Visual Fellowship application code, dependencies, feasibility experiments, and app tests remain absent. Application implementation authorization remains pending. Sauron Core's schema regression evidence is recorded below.
- Visual Fellowship architecture now lives in the sibling standalone repository sauron-visual-fellowship. E-01 to E-13 remain unverified and implementation remains unauthorized. Run-start manifest persistence remains aligned across the design, API, schema, backlog, and test plan.
- The sibling repository contains all 24 shared core-domain filenames plus four project-specific docs, 28 context documents total. Eleven supplemental documents link to existing contracts.
- Sauron CLI installed 48 selected contributor skills into .agents/skills and .claude/skills, plus nine Fellowship agents for Claude and Codex. No app dependencies or application code were added.
- Session: [[session-2026-11-28-visual-fellowship-core-domain-inventory]].
- Session: [[session-2026-11-28-visual-fellowship-extraction]].
- Added a reusable context/core-domains/system-design.md template and conditional output rule to define-core-domains.
- Session: [[session-2026-11-28-visual-fellowship-staged-readiness]].
- Session: [[session-2026-11-28-visual-fellowship-system-design]].

## Config schema installation

- Confirmed that generated `sauron.config.yaml` references `./schema/sauron.schema.json`, but the prior installer omitted that workspace file.
- Init and sync now include the package-bundled schema as a tracked install output. `repair` uses the same output builder.
- The Visual Fellowship workspace now contains the matching schema file, recorded in its `.sauron/manifest.json`.
- The build and targeted init end-to-end tests pass. The targeted test failed first because the schema was missing.
- Sauron 4.0.0 remains published without this installer change. A later release is needed to deliver the fix to fresh installations.
- The Visual Fellowship README distinguishes the planned stack from implemented code. Approved project instructions now sit outside the Sauron-managed blocks in `AGENTS.md` and `CLAUDE.md`.
- The agent configuration uses the planned stack, marks app commands as undefined, and defers a code-style example until app source exists. `AGENTS.md` stays below 150 lines. `CLAUDE.md` retains its longer Sauron-managed block.
- Session: [[session-2026-11-29-visual-fellowship-agent-instructions]].
- Added three project-specific Claude commands for planning, implementing, and verifying one Visual Fellowship backlog task. The Core command catalog remains disabled in the project config.
- Session: [[session-2026-11-29-visual-fellowship-commands]].
- Added a Claude `/progress-report` shortcut and shared AGENTS guidance that directs all Sauron-aware agents to the installed progress, commit-message, and PR-description skills.
- The command requires explicit scope before reporting an initial repository with no Git baseline. It never stages, commits, pushes, or opens a PR.
- Session: [[session-2026-11-29-visual-fellowship-progress-report]].

## Skill catalog lookup

- Compared the local skills with the REA reverse-engineering toolkit. `eye` covers bounded static file evidence; `debug-react-native-with-radon` covers live React Native inspection. Neither covers REA's broader MCP and CLI investigation workflow.
- Session: [[session-2026-11-30-rea-skill-lookup]].


## Investment research suite

- One installable /investment-research-suite workflow contains seven internal mode guides
  and the optional money-rules reference.
- General money-rule requests route to the same root skill. The reference is loaded
  only when budgeting, saving, debt, credit-use or retirement heuristics are relevant.
- The reference distinguishes sourced guidance from nonstandard or situational rules.
  It flags U.S./Canada-specific account labels and avoids treating PH programs as
  interchangeable employer matches.
- Added source links to CFPB, Investor.gov, BSP, Pag-IBIG, IRS, CRA and the Society of
  Actuaries.
- Sauron find-skill ranks investment-research first for a 50/30/20 and Rule of 72
  query. The installer dry-run simulated one skill and 20 file outputs across
  .agents/skills and .claude/skills, with zero files written.
- npm run check-docs and git diff --check pass.
- The earlier npm test run exited 1 with 11 failing cases. Six symlink cases returned
  EPERM, two temporary schema fixture cases returned ENOENT, and three installer or
  agent assertions failed. The money-rules documentation update did not rerun npm test.
- Sessions: [[session-2026-11-30-investment-research-toolkit]] and
  [[session-2026-11-30-investment-research-money-rules]].

## Skills rename (2026-12-05)

- Applied and uncommitted. See [[session-2026-12-05-skills-rename]] and [[open-items]].
- Picker fix and user-owned guide files are done and uncommitted.
- Rounds 6 and 7: defects fixed, 17 skills and the data department added. Uncommitted.
