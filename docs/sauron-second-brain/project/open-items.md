# Open Items

Updated: 2026-12-31. Current evidence: [[status]], [[phase-1-11-review]].
Release procedure: [[release-and-publish]].

## Local delivery

- 4.0.0 is published to npm. The canonical tarball URL serves HTTP 200 after cache expiry.
  A fresh npm install and status check pass.

- Phase 11 merges through PR #30 at 28d9269.
- PR #30 hosted Node 20/22/24 pass at e181c59.
- Docker config validates with sauron-ai project and sauron-ai:local image.
- Docker build/status pass. Miguel's build log reports 1.31 MB transferred, below 182 MB.
  A local rerun prints the status banner with the default entrypoint.

## Real-tool gates

- UNVERIFIED: Eye on Miguel's own build and svla HAR. Miguel explicitly defers both
  on 2026-11-08 because paths are unavailable. Do not execute the build. Redact HAR reports.
- Picker: PowerShell arrow navigation and decline/exit pass. Git Bash arrows, Space,
  Backspace and Ctrl+C cancellation pass without writes. Git Bash also installs 11 selected
  skills and preselects the same saved plan on rerun. PowerShell repeats that 11-skill test.
- Uninstall on a real project with user edits. Synthetic preservation tests are separate.
- Claude Code plugin validates, installs and lists as enabled in isolated local state.
  Live /agents, /gandalf, /output-style and /plan-feature sessions remain open.
- OpenCode debug agents discovers Gandalf, Frodo and Samwise from the fixture.
  Real OpenCode slash command and refusal of a missing tool remain open.
- Real Claude Code missing-tool refusal. Bash command limits are not enforced by agent files.
- Real omp discovery and tools fields, plus Codex/Copilot discovery, models and tools.
- Runtime note/alias loading in Claude, Pi, Windsurf, Cline, Cursor, OpenCode and omp.
- Beta runtime promotion needs evidence. OpenCode remains the only stable tier.
- Memory starter human review and Sauron Obsidian UI check remain pending.
- Real-project security scan findings need human review.
- pnpm dlx and both install scripts need real installation checks.
- Unverified runtime paths: Trae, Pi, Kimi, Hermes, OpenClaw and AdaL.
  See docs/runtime-scaffolds.md. Antigravity has no adapter.

## Landing and launch

- 2026-12-31 landing redesign: not tested on a real phone, Safari, Firefox, or a screen reader.
  Merged as https://github.com/iging/sauron-landing-page/pull/4. The tool picker ids and setup output match 5.0.0, so recheck them for 6.0.
- Advisor 1.2.0 is synced. Compiler now indexes 248 installable owners, not supporting files.
- Catalog regression tests, typecheck, lint and static export pass locally.
- Landing browser/UI review and deployment remain unverified. No landing commit/push.
- Prior landing launch audit remains historical:
  ../sauron-backup-2026-12-04/landing-notes-2026-12-31/launch-audit-2026-11-02.md.
- Trademark/license/legal review and GitHub private vulnerability reporting need the owner.
- Optional plugin icon remains a follow-up, not evidence of a verified plugin install.
- Separate launch gaps: breach runbook, error alerts, CSP, X-Content-Type-Options and
  primary-action event. These are not missing Phase 1-11 implementations.
- Do not assume live privacy links or deployed data match local files without a live check.
- sauron-ai.vercel.app ownership remains unknown. Use the configured sauron-cli site.

## Closed implementation gaps

- Runtime matrix: 248 skills, five native-agent runtimes, three command runtimes.
- Visual Fellowship agent instructions now add approved project rules outside Sauron-managed blocks. The planned stack and undefined app commands are explicit. The code-style snippet waits for app source.
- Landing advisor drift and recursive catalog overcount.
- Docker project/image naming and matching public documentation.
- The graph page is one offline file with its own WebGL2 scene. It has no CDN library or web font.
- PowerShell installer tests fall back to powershell.exe when pwsh is unavailable.
- Public startup docs and current vault plans now follow the approved 4.0.0 scope.
- Chalk/commander removal and Clack 1.8.1 pin are complete.
- No Caveman savings benchmark exists. Publish no percentage without measured raw data.
- Preserve local edits, four stashes, and fix-readline-types worktree.
- Older release and research context: [[historical-open-items]], [[roadmap-brief]].

## Visual Fellowship planning

- Context is ready for staged implementation after explicit user authorization. Application implementation remains unapproved.
- The working stack is Electron, React and TypeScript, Vite through electron-vite, Tailwind CSS v4, Canvas 2D, and electron-builder packaging. Vitest and Playwright are the test defaults. E-02 must prove the secure Electron test harness.
- E-01 to E-03 validate the fail-closed Host, IPC, and persistence foundation. E-04 to E-07 gate automated writes and managed terminals by exact OS and execution profile.
- E-08 and E-09 gate each selected provider. E-10 gates the Canvas performance claim after the scene exists. E-13 gates sensitive local content. E-11 and E-12 plus accessibility, provider, license, and IP reviews gate public release.
- Prompt Master remains contributor task-intake guidance. Runtime prompt assembly stays within Context and Memory and Work Orchestration.
- CSS tokens, responsive reflow, and 200 percent text/display checks are recorded in the Design System. No CSS unit alone proves accessibility.
- Visual Fellowship runtime design now lives in sibling standalone repository sauron-visual-fellowship. E-01 to E-13 still need evidence at their owning stages.
- Core-domain template coverage is complete at 24 of 24 shared filenames. Four project-only planning docs remain. No new architecture gate was introduced by this inventory update.
- Visual Fellowship meets the system-design template trigger. Its system-design.md now lives in the sibling standalone repository. Execution, Attempt, and Context Manifest creation commits atomically before provider launch, with verification in C-07, C-14, C-15, and O-11.

## Sauron config schema follow-up

- FIXED IN WORKING TREE: `init` and `sync` install `schema/sauron.schema.json` through the managed asset pipeline. The Visual Fellowship workspace now has the non-empty schema and tracks it in its manifest.
- RELEASE PENDING: The published Sauron 4.0.0 package does not contain this installer fix. Ship it in a later Sauron release before expecting fresh community installs to receive the schema.

## Visual Fellowship commands

- Claude project commands now cover one-task planning, implementation, and verification. Application package scripts remain undefined until the app package exists. The verification command treats missing checks as unavailable.
- `/progress-report` now uses the existing shared progress, commit-message, PR-description, and writing skills. Other Sauron-aware agents use the same skills through `AGENTS.md`; the slash shortcut remains Claude-specific.
- The Visual Fellowship repository has no Git commit baseline yet. The report command requires an explicit path scope until a baseline exists.

## Skill catalog lookup

- No follow-up requested. The closest existing skills and scope gaps are recorded in [[session-2026-11-30-rea-skill-lookup]].


## Investment research toolkit

- UNVERIFIED: A real runtime installation and automatic invocation have not been
  tested across Sauron targets.
- The add dry-run simulated one installable investment-research suite for
  .agents/skills and .claude/skills and wrote no files.
- The 189 source hosts are candidate discovery links, not individual site audits.
  Verify exact pages, dates, access terms and jurisdiction during each research task.
- Money-rule percentages and formulas are heuristics unless the linked source establishes
  a defined method. Recheck country-specific credit, tax and retirement rules when used.
- No standalone Wealth Habit Plan file was found under skills/ or docs/. The money-rules
  reference is linked from investment-research. Connect another plan file if one is
  located elsewhere in the workspace.
- FIXED (2026-12-05): the 5 installer and agent test failures came from every install plan
  now writing the config schema. The tests are updated and all 394 pass. The earlier
  symlink EPERM cases did not recur.
- Public distribution still requires the repository owner's release and applicable
  legal review.

## After the skills rename (2026-12-05)

- Decide the version and release notes before any publish. This change is breaking.
- `scripts/skills/ingest-skills.mjs` exits on start. Remove it or rewrite it.
- `add` with an unknown skill exits 0. This behavior is older than the rename.
- Delete `..\sauron-backup-2026-12-04` once the rename is committed and trusted.
- Deferred: "Not for X" description lines. Lexical search would also match the excluded words.
- Some runtime rule files list the whole skill catalog, including skills not installed.
- An edited guide gets no later updates. `init` prints a notice.
- Trigger rows are broadened. The score is not independent, so get test sentences from the owner.
- Skill gap report: 11 candidates are built. The rest wait for the owner.
- Six more skills are built. Four of 12 first-time router sentences miss them.

## Project context skills (2026-12-05)

- define-core-domains was walked through once on a sample idea by its own author. An independent
  run, and runs of the enterprise and engineering loop skills, are still open.
- FIXED on feature/sauron-6-0: `sauron add` saves the skill to the config, so `sync` updates it.
- Follow-up: set-up-skills-for-project, scripts/agents/scaffold-agents.mjs, and the business and
  content suites still use context/ or projects/<name>/ layouts.

## Sauron 6.0 (2026-12-06)

- Published 5.0.0 still has three bugs that are fixed on this branch: `graph` on a subfolder ignores
  aliases from the `tsconfig.json` above it, `scan` reports a full install as incomplete, and
  `build-excel-spreadsheet` names a missing script.
- The new LibreOffice formula check in `build-excel-spreadsheet` has not run on a real workbook.
- The Excel guide in `build-excel-spreadsheet` declared a proprietary license. It is rewritten from
  scratch on this branch. Published versions up to 5.0.0 and the Git history still hold the old text.
- Not released. Needs: merge of the 6.0 pull request, CHANGELOG `[6.0.0]`, version bump files, tarball test, owner publish.
- `upgrade` only lists leftover guide text and old documents. The path fixes for the Visual Fellowship docs were applied on 2026-12-06.
- Real-project trials of `upgrade --prune` beyond the Visual Fellowship copy are still open.
