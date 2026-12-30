# Changelog

Notable changes to Sauron. Versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Upgrading

- `sauron upgrade` now rewrites skill IDs that were renamed or retired, using a table that ships in
  the package, and reports skill folders, guide text, documents, and context folders that an older
  install left behind. `--prune` removes unchanged leftover skill folders with a backup. See
  `docs/01-getting-started/upgrading.md`.
- `sauron add` saves the skill in `sauron.config.yaml`, so `sync` keeps it.
- `context.dir` in the config sets the context folder, and `sauron context check` finds
  placeholders, missing sources, empty sections, broken links, and nested folders. `sauron doctor`
  mentions the result.
- **Breaking:** Node.js 22 or newer. Node 20 reached end of life.

### Added

- `sauron status --json` prints the runtimes, agents, and skill count in a stable shape.
- Published schemas for agent specs and trace events, in `schema/`. See
  `docs/01-getting-started/building-on-core.md`.
- `write-less-code` includes guidance on settling a request before coding, verifiable goals, and
  surgical changes to existing code.
- `write-less-code` carries its own design references: code design, functions, naming, modules,
  design patterns, splitting files, and error handling.
- `design-suite` has five anti-slop core rules for any design: hierarchy, simple layout, typography,
  removing what does not belong, and brand consistency. Sixteen of its skills load them.
- `design-suite` has a CSS units guide that says when to use `rem`, `%`, `px`, `vw`, and `em`. Twelve
  of its skills load it for web work, and `lint-ui-code` reports three unit mistakes.

### Changed

- The page from `sauron graph` is redesigned. Each folder is a world, each file is a tower, and the
  worlds slowly close in on each other. Four original guardians, Anchor, Tide, Loom, and Ember, hold
  them apart with the ionosphere, a globe of glass hoops, and a turning column of sea in each gap. Towers
  break where they are hit. When the three tire, or when you press a button, Ember comes to the
  middle and pushes every world apart. The others hold on until that is done. The page then labels
  the imports between folders. It works offline, with no library or web font.
- **Breaking:** `define-core-domains`, `define-enterprise-context`, `engineering-loop-suite`, and
  `propose-folder-structure` write to a flat `docs/context/` folder in your project instead of
  `projects/<name>/context/`.
- To migrate, move your documents from `projects/<name>/context/` or `context/core-domains/` into
  `docs/context/`, with no subfolders. Merge files that cover the same topic. The three context
  skills offer to do this and move nothing without your approval. Run `sauron add` again for each
  skill you added that way, because `sync` does not update it.
- The three context skills treat the files in `context/` as their basis. They write only files and
  sections that apply, from established facts, and ask instead of assuming.

### Fixed

- `sauron graph` on a subfolder such as `src` now resolves aliases from the `tsconfig.json` or
  `jsconfig.json` above it.
- 64 brand preset `DESIGN.md` files have valid YAML again. Their text styles and components had lost
  their nesting.
- `sauron scan` covers a full install for every runtime. Limits are now 4000 files and 32 MiB.
- `build-excel-spreadsheet` no longer calls a script that was never included. It checks formulas with
  LibreOffice.
- The Excel guide in `build-excel-spreadsheet` is rewritten. The old one carried a license that did not
  match this package.
- Old details across the guides, agent files, and project specs: Node version, skill and department
  counts, runtime file paths, and skill names from before 5.0.0. `docker/README.md` used a skill name
  that no longer exists.
- Notes in `core/skills/` linked to files on one developer's computer. They now use relative links.
- `design-suite` works from a plain request such as "enhance this page". Its links pointed to folders
  that exist only in the Sauron repository, so installed copies could not open them. It now names the
  skill it picked, reads the references that skill requires, and lists what it read.
- The basis files now ship in the npm package and release bundle, and install with their skill under
  `references/`. Earlier packages did not include them.

## [5.0.0] - 2026-12-05

### Added

- A `data` department with `check-data-analysis`.
- Skills: `verify-library-usage`, `review-test-changes`, `connect-database-safely`,
  `remediate-leaked-secret`, `vet-agent-extensions`, `handle-webhooks`,
  `capture-agent-corrections`, `verify-report-citations`, `draft-work-email`, and
  `check-job-offer`.
- Skills: `sync-api-types`, `integrate-payments`, `review-infrastructure-plan`,
  `prompt-injection-guide`, `design-agent-tools`, and `migrate-llm-model`.
- `fix-stale-docs` also checks instruction files for bloat, conflicts, and misplaced rules.
- Skills no longer require a compliance script that did not exist, and image prompt skills no
  longer pin a model version.

### Changed

- **Breaking:** every instruction file, including the runtime rule files, belongs to you. They have no managed
  block and are never changed after you edit them. Older marker lines are removed with a backup.
- Generated files no longer include writing rules, TDD rules, an anti-pattern list, or assumed npm
  commands. Commands come from `package.json` scripts. `CLAUDE.md` imports `AGENTS.md`.
- **Breaking:** rename skills to plain names. Actions read as verb and object, guides end in
  `-guide`, brand presets in `-style`, and routed suites in `-suite`. See
  `docs/skill-rename-guide.md`.
- **Breaking:** add the business, career, content, prompting, and research departments, and
  flatten prompt, research, and business collections into standalone skills.
- **Breaking:** no aliases for old skill IDs. `init` stops on a saved old ID. `add` reports
  NOT FOUND and adds nothing, with exit code 0.
- Installed command names change: `sauron-agent-observability` becomes `agent-observability`, `sauron-chunking-evaluator` becomes `chunking-evaluator`, `sauron-context-engineering` becomes `context-engineering`, `sauron-handoff` becomes `handoff`, `sauron-langgraph-orchestrator` becomes `langgraph-orchestrator`, `sauron-llamaindex-retrieval` becomes `llamaindex-retrieval`, `sauron-promptfoo-eval-runner` becomes `promptfoo-eval-runner`, `sauron-rag-pipeline-builder` becomes `rag-pipeline-builder`, `sauron-reranker-optimizer` becomes `reranker-optimizer`, `sauron-vector-db-selector` becomes `vector-db-selector`.
- Let knowledge skills build and fix on request. They still ask before deleting, adding
  dependencies, changing schemas, publishing, or applying infrastructure changes.
- Remove changelog, anti-pattern table, and unverified portability sections from skill bodies.
  Skill bodies no longer require sections 7 and 8.
- Widen skill descriptions with their trigger phrases.

### Removed

- Four duplicate prompt skills. The guide lists their replacements.

### Dependencies

- `@clack/prompts` 1.9.0 and `@types/node` 26.6.11.

### Fixed

- `init` and `sync` install `schema/sauron.schema.json` so editors can validate the config.
- The skill picker starts a newly opened department with nothing checked. Saved choices stay
  checked.
- Skill search matches plural verbs such as "crashes", reads router tables, and skips
  reference folders.
- Broken router example paths and references to files that do not exist.

## [4.0.0] - 2026-11-14

### Changed

- Expand adapter source spacing and parser declarations, preserving comments and executable syntax.
- Document evidence contracts, parser boundaries and contributor conventions in focused comments.

- Use config v2 runtime toggles and top-level skill selections as the install source of truth.
- Require existing v1 projects to run `sauron upgrade` before `init` or `sync`.
- Preselect saved choices when interactive `init` runs again.

- Keep scaffold notes at the Pi, Claude Code, Windsurf, Cline, and Cursor runtime roots.
- Use one installable catalog for status, skill lists, and generated skill references: 248 skills
  across nine departments. Rebuild the 20-runtime matrix from the scaffold reference.
- Prefix colliding bundled command wrappers with `sauron-` while keeping skill names unchanged.
- Retire unchanged old notes and command wrappers during sync, with backups. Keep user edits.

- Require Node.js 20.12.0 or newer and verify CI on Node 20, 22, and 24.
- Pin `@clack/prompts` to 1.8.1 and keep `@types/node` on major 20.
- Align plugin, Python, and installer versions with the npm package.

### Fixed

- Correct runtime counts, migration guidance, CLI native-agent help, and Docker project/image names.
- Pin the graph library CDN assets to vis-network 10.1.5.
- Fall back to Windows PowerShell for installer checks when pwsh is unavailable.

- Align all installers with Node 20.12.0 and use one CLI-only Docker Compose configuration.
- Select the user-project mount with SAURON_WORKSPACE, lock Docker installs to npm ci, invoke
  Node directly on Windows clones, and exclude local state and worktrees from build contexts.

- Correct CLI picker JSDoc and narrow Clack cancellation symbols during JavaScript type checks.
- Remove an unused `yaml` import from the CLI entry point.

- Keep normalized npm executable paths without a leading `./`.

### Added

- Add Sauron Eye with bounded static parsers, evidence ledgers, diff/export/reuse and MCP stdio.
- Add folder-structure-advisor and its proposal step after both context workflows.
- Add the attributed, re-authored llm-wiki skill and selected-install guide pointers.

- Add read-only sauron scan for selected agent prompts, hooks, MCP config, and permissions.
- Emit redacted text, JSON, and SARIF review hints, explicit coverage diagnostics, and CI exits
  with bounded file traversal and no execution, network access, or repair actions.

- Add sauron memory init with a portable second-brain startup set, index, and append-only log.
- Create new vaults exclusively through ConflictManager, preserve existing destinations, and
  keep user knowledge outside runtime install tracking so uninstall cannot delete it.

- Native Codex TOML and Copilot .agent.md subagents, with shared access notes and model tiers.
- Preserve saved native opt-ins and edited agents across sync, repair, and uninstall.

- Agent specs state a toolset, shell intents, and a model tier. Claude Code agents get `tools`
  and `model`, OpenCode agents get `permissions` rules, omp read-only agents get `tools`, and
  every agent gets an Access section. Shell intents resolve to the project's own commands.
- `agents.models` in `sauron.config.yaml` sets the real model per runtime and tier.

- `init --profile=minimal|recommended|frontend|backend|full`, named setups that skip the questions.
- Runtime support tiers (stable, beta, instruction-only) with evidence, shown by `sauron status`.
- `sauron plugin`, which builds a Claude Code plugin and a local marketplace that pass
  `claude plugin validate`.

- `sauron list-installed` and `sauron doctor`, read-only checks of Node, config, manifest, and
  installed files. `doctor` exits with code 1 on an error.
- `sauron repair`, which applies saved choices again so missing files and blocks come back.
- `sauron uninstall`, a preview by default. With `--yes` it removes unchanged Sauron files and
  managed blocks, keeps edited files, config, and `.sauron/`, and backs up every change.

- Per-skill interactive init in both arrow-key and numbered flows, with frontmatter names
  and description hints. Revisit departments, keep checked subsets, select none, or cancel.
- Backspace returns from an arrow skill list to departments. Numbered input accepts back or 0.
- Save picker choices as explicit skill ids so future sync does not widen a checked subset.

- `sauron upgrade` with dry-run preview, exact config backups, and migration reports.
- `sauron upgrade --to=1` for reversible department-based configs, with lossy conversion refused.
- Schema and catalog validation before configuration or runtime writes.
- Mixed department and individual skill selections in config and script flags.

### Removed

- Unused `chalk` and `commander` dependencies.

## [3.2.0] - 2026-11-02

### Added

- Native Fellowship subagents and slash commands for OpenCode and omp.
- `nativeRuntimes` in saved `init:` choices. A config saved before this change stays Claude-only on `sync`.
- `launch-compliance-audit` and `website-launch-audit` skills.
- `LICENSE`, `PRIVACY.md`, `DISCLAIMER.md`, `CODE_OF_CONDUCT.md`, `SUPPORT.md`, this changelog, and GitHub issue and pull request templates.

### Changed

- The published package now includes its license files.
- Package metadata states the license choice: MIT, Apache-2.0, or the Unlicense.
- Internal project notes in `docs/handoffs/` and `docs/sauron-second-brain/` no longer ship in the npm package.

### Fixed

- OpenCode and omp notes moved to `.opencode/README.md` and `.omp/README.md`. In `agents/` or `commands/`, a note loaded as an agent or a command. `sync` removes the old notes unless you edited them.
- `licenses/LICENSE-APACHE-2.0` now holds the full license text.

### Removed

- Token savings figures that had no benchmark behind them.

## [3.1.0] - 2026-10-25

### Added

- Arrow-key `init` setup.
- `omp` (oh-my-pi) runtime, for 20 runtimes in total.
- Graph galaxy layout and active department chips.

### Fixed

- Backspace no longer erases the setup question.
- The terminal returns after setup finishes.
- `sauron graph` works from the npm package, because `scripts/` is now published.
- The graph skips framework build output and resolves path aliases and workspace imports.

## [3.0.0] - 2026-10-20

### Changed

- `init` writes each runtime's documented scaffold, and stopped writing 12 legacy files such as `.cursorrules`.
- Writes merge into existing files and keep backups in `.sauron/backups/`.
- Caveman Mode is on by default.
- Claude Code gets native subagents, slash commands, and skills.
