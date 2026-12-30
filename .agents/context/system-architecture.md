# ARCHITECTURE: System Architecture: Sauron AI

> **Purpose:** Describes the technical architecture, runtime adapter matrix, Fellowship orchestration layer, directory boundaries, and sandboxing model for `Sauron AI`.

_Last updated: 2026-12-30_

---

## 1. System Overview and Foundational Architecture

Sauron AI operates as a local-first, deterministic transpile-and-orchestration engine for AI coding agents. It compiles a declarative Master Specification (`sauron.config.yaml`) into runtime-native instructions across 20 AI coding agent environments in under 50 milliseconds.

```mermaid
graph TD
  User["Developer / Terminal / IDE"] --> CLI["Sauron CLI (npx / shell)"]
  CLI --> ConfigParser["Master Spec Parser (sauron.config.yaml)"]
  ConfigParser --> FellowshipRouter["The Fellowship Engine (9 Sub-Agents)"]
  ConfigParser --> CommandCatalog["Universal Command Catalog (114 Commands)"]
  ConfigParser --> SkillSuite["Modular Skills Suite (15 Departments)"]
  FellowshipRouter --> Transpiler["Universal Transpiler Engine"]
  CommandCatalog --> Transpiler
  SkillSuite --> Transpiler
  Transpiler --> ConflictMgr["Conflict & Backup Manager (.bak)"]
  ConflictMgr --> Adapters["Runtime Adapter Matrix (20 Runtimes)"]
  Adapters --> OutClaude["Claude Code (CLAUDE.md, .claude/)"]
  Adapters --> OutCursor["Cursor (.cursor/rules/sauron.mdc)"]
  Adapters --> OutWindsurf["Windsurf (.windsurf/rules/sauron.md)"]
  Adapters --> OutCopilot["Copilot (.github/copilot-instructions.md)"]
  Adapters --> OutCline["Cline (.cline/rules/sauron.md)"]
  Adapters --> OutTrae["Trae (.trae/rules/project_rules.md)"]
  Adapters --> OutZed["Zed (.rules)"]
  Adapters --> OutOthers["VS Code, Codex, Gemini, Hermes, Kimi, Kiro, OpenClaw, OpenCode, Pi, omp, Qwen, AdaL, CodeBuddy"]
```

---

## 2. Layered Architecture and Conventions

1. **Presentation & Invocation Layer:**
   - Command-line interfaces: `npx sauron-ai [init|sync|add|upgrade|doctor]` and `install.sh` / `install.ps1`.
   - Omnichannel bindings: 114 bundled slash commands (`commands/`), direct persona tagging (`@gandalf`, `@aragorn`), and intent-based routing.
2. **Core Fellowship Layer:**
   - 9 specialized sub-agent definitions with strict role and authority boundaries:
     - `gandalf`: Master Planner and Strategic Task Decomposer (`context/PRD.md`, `context/TASKS.md`).
     - `aragorn`: Principal Architect, Layer Boundaries, and Schema Guardian (`context/ARCHITECTURE.md`, `context/SCHEMA.md`).
     - `legolas`: AST Linter, Syntax Inspector, and Import Hygiene Guardian.
     - `gimli`: AST Refactorer, Dead Code Slasher, and Complexity Reducer.
     - `boromir`: Security Shield, Threat Modeler, and Secret Leak Detector.
     - `frodo`: Core Task Ringbearer and Focused Atomic Execution Engine.
     - `samwise`: Git Conventional Commits, Worktree Manager, and State Auditor.
     - `merry`: Test-Driven Development Specialist and Test Coverage Auditor.
     - `pippin`: Chaos Prober, Boundary Edge-Case Hunter, and Fuzzer.
3. **Department Skill Layer (`skills/`):**
   - Autonomous, self-contained capability suites organized into 15 functional departments:
     - `skills/architecture/`: API design, ADRs, clean architecture, feature flags, function design, module organization, naming conventions.
     - `skills/backend/`: Backend development, caching, database access, Python, websocket management.
     - `skills/database/`: Database migration, postgres query planning, zero-downtime partitioning.
     - `skills/devops/`: CI/CD deployment, Docker, git bash, powershell, shell scripting, windows batch.
     - `skills/frontend/`: Design suite, HTML/CSS, JavaScript, TypeScript, React, Next.js, Tailwind, and React Native.
     - `skills/quality/`: Testing guide, write tests, large file splitting, tech debt, flaky test resolution, pact contract testing, playwright visual fixtures, evaluation harness.
     - `skills/security/`: Agent guard, incident response, OWASP ASVS verification, SAST code scanner, SBOM generation, zero-trust identity.
     - `skills/ai-engineering/`: Retrieval, agent graphs, evaluations, and tracing.
     - `skills/business/`: Business lifecycle, meetings, negotiation, and spreadsheets.
     - `skills/career/`: Job search suite and cover letters.
     - `skills/data/`: Checking data analyses.
     - `skills/content/`: Writing rules, content suite, and drafting.
     - `skills/prompting/`: Prompt writing, audits, and skill authoring.
     - `skills/research/`: Research, project wiki, and investment research suite.
     - `skills/workflow/`: Development suites, planning, handoffs, and git work.
4. **Adapter and Transpiler Layer (`adapters/`):**
   - Transpiles unified definitions into target file formats using deterministic templates and regex-safe parsing.
5. **Safety and Storage Layer (`.sauron/`):**
   - Non-destructive backup utility generating timestamped `.bak` files.
   - Manifest state tracker (`.sauron/manifest.json`) recording checksums and file origins.

---

## 3. Directory and Domain Structure

```text
sauron/
├── .agents/context/         # This specification set
├── .github/                 # GitHub workflows, issue templates, and copilot instructions
├── .husky/                  # Git hooks: pre-commit and pre-push
├── .sauron/                 # Workspace metadata and safe backup store
│   ├── backups/             # Timestamped rollback copies (*.bak)
│   └── manifest.json        # State manifest tracking generated file hashes
├── adapters/                # TypeScript engine: one adapter per runtime, plus shared modules
│   ├── types.ts             # Adapter contracts and runtime options
│   ├── registry.ts          # Runtime registry
│   ├── transpiler.ts        # Runs the selected adapters
│   ├── conflict-manager.ts  # Non-destructive file writer with automated backups
│   ├── installer.ts         # Installs skills, agents, and commands
│   └── lifecycle.ts         # doctor, repair, and uninstall
├── bin/                     # CLI entry point (sauron.mjs), Python wrapper, and installers
├── commands/                # 114 bundled slash command definitions
├── config/                  # Default config, JSON Schema, and the skill rename table
├── context/                 # Basis files for the project context skills
│   ├── core-domains/        # Used by define-core-domains
│   ├── engineering-loop/    # Used by engineering-loop-suite
│   └── software-engineering/ # Used by define-enterprise-context
├── core/                    # Agent definitions
│   ├── fellowship/          # 9 Fellowship agent profiles
│   ├── agents/              # 69 specialist agents
│   └── skills/              # Base skill notes used by the core agents
├── docker/                  # CLI image and its guide
├── docs/                    # User guides, audits, handoffs, and the second brain
├── licenses/                # MIT, Apache-2.0, and Unlicense
├── references/              # Anti-patterns, Fellowship contracts, and runtime matrix
├── rules/                   # Common, engineering, language, and security rules
├── schema/                  # Copy of the config JSON Schema
├── scripts/                 # Scaffolding, hooks, install, security, and skill maintenance
├── skills/                  # 296 installable skills in 15 departments
├── tests/                   # Unit, integration, end-to-end, and sandbox tests
├── package.json             # Node package manifest
├── pyproject.toml           # Python package manifest
└── tsconfig.json            # Strict TypeScript configuration
```

---

## 4. Runtime Adapter Matrix (20 Runtimes)

Every runtime also shares `AGENTS.md`. Formats and evidence are in
[runtime-matrix.md](../../references/runtime-matrix.md).

| #   | Runtime                      | Primary file                      |
| :-- | :--------------------------- | :-------------------------------- |
| 1   | **Claude Code**              | `CLAUDE.md`                       |
| 2   | **Codex**                    | `.codex/config.toml`              |
| 3   | **Cursor**                   | `.cursor/rules/sauron.mdc`        |
| 4   | **GitHub Copilot**           | `.github/copilot-instructions.md` |
| 5   | **VS Code**                  | `.vscode/settings.json`           |
| 6   | **Windsurf (Devin Desktop)** | `.windsurf/rules/sauron.md`       |
| 7   | **Cline**                    | `.cline/rules/sauron.md`          |
| 8   | **Gemini CLI**               | `GEMINI.md`                       |
| 9   | **Qwen Code**                | `QWEN.md`                         |
| 10  | **OpenCode**                 | `opencode.json`                   |
| 11  | **Kiro**                     | `.kiro/steering/sauron.md`        |
| 12  | **CodeBuddy**                | `.codebuddy/rules/sauron.md`      |
| 13  | **Zed**                      | `.rules`                          |
| 14  | **Trae**                     | `.trae/rules/project_rules.md`    |
| 15  | **Pi**                       | `.pi/README.md`                   |
| 16  | **omp (oh-my-pi)**           | `.omp/mcp.json`                   |
| 17  | **Kimi**                     | `.kimi/prompt.md`                 |
| 18  | **Hermes**                   | `.hermesrules`                    |
| 19  | **OpenClaw**                 | `.openclaw/config.json`           |
| 20  | **AdaL**                     | `.adalrules`                      |

---

## 5. Security and Sandboxing Architecture

Sauron enforces defense-in-depth through concrete runtime controls:

1. **Local Execution Invariant:** Zero remote telemetry, zero outbound prompt sniffing, and zero network calls during code transpilation. All templates render locally from static files.
2. **Deterministic File Boundaries:** Write operations target only designated repository paths. System files, hidden directories outside `.sauron`, and parent directories are protected by boundary path checks.
3. **Destructive Overwrite Defense:** The `ConflictManager` hashes target files, checks for differences, and automatically creates backup snapshots in `.sauron/backups/` before any write.
4. **Sandboxing Isolation:** Full support for running within Docker containers and development containers (`.devcontainer/`), ensuring that untrusted execution environments cannot access host network interfaces or unauthorized volumes.
