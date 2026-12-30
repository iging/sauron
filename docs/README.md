# Sauron Documentation Portal

> Universal AI Agent Harness for 20 runtimes. Documentation for 5.0.0.

Welcome to the Sauron documentation portal. This directory provides complete, structured guides covering the Sauron architecture, Fellowship sub-agents, skill ecosystem, runtime adapters, token conservation engine, and safety mechanisms.

---

## Documentation Structure

Browse the documentation by topic:

### [01. Getting Started](01-getting-started/quickstart.md)

- [Quickstart Guide](01-getting-started/quickstart.md) : System prerequisites, installation, initialization, and verification.
- [Configuration Reference](01-getting-started/configuration.md) : Master configuration schema (`sauron.config.yaml`), project flags, and adapter toggles.
- [CLI Command Reference](01-getting-started/cli-reference.md) : Syntax, flags, and options for `init`, `status`, `list-skills`, and `sync`.
- [Frequently Asked Questions (FAQ)](01-getting-started/faq.md) : Common questions on backups, zero-telemetry, migration, and multi-IDE synchronization.

- [Config v2 and Migration](01-getting-started/config-v2.md): Preview, backup, migrate and sync.
- [Install Lifecycle](01-getting-started/install-lifecycle.md): Inspect, diagnose, repair and uninstall.
- [Upgrading an Older Project](01-getting-started/upgrading.md): Renamed skills, leftovers, and the context folder.
- [Skill Picker](01-getting-started/skill-picker.md): Department and individual skill selection.
- [Profiles and Plugin](01-getting-started/profiles-and-plugin.md): Named installs and local marketplace.
- [Memory Init](01-getting-started/memory-init.md): Create-only second brain starter.
- [Eye](01-getting-started/eye.md): Bounded static inspection and explicit partial coverage.
- [Building on Core](01-getting-started/building-on-core.md): Schemas and `--json` outputs a separate tool can rely on.

### [02. The Fellowship of 9 Sub-Agents](02-fellowship-agents/overview.md)

- [Fellowship Overview](02-fellowship-agents/overview.md) : Multi-agent coordination model, authority boundaries, and handoff protocols.
- [Gandalf (Master Planner)](02-fellowship-agents/gandalf.md) : Strategy guide, requirements extraction, and task decomposition.
- [Aragorn (System Architect)](02-fellowship-agents/aragorn.md) : Foundation standards, design engineering, and structural consistency.
- [Legolas (Precision Linter)](02-fellowship-agents/legolas.md) : Lint review, syntax bug detection, Caveman token compression, and accessibility.
- [Gimli (Backend & Database)](02-fellowship-agents/gimli.md) : API endpoint scaffolding, database migrations, and schema sync.
- [Boromir (Security Shield)](02-fellowship-agents/boromir.md) : Vulnerability scanning, OWASP Top 10 compliance, and guardrails.
- [Frodo (Core Task Executor)](02-fellowship-agents/frodo.md) : Ringbearer, autonomous dev execution, and engineering loop progression.
- [Samwise (State Keeper)](02-fellowship-agents/samwise.md) : Git commits, workspace organization, handoff state, and career search.
- [Merry (QA & TDD Specialist)](02-fellowship-agents/merry.md) : Test-driven development, deterministic unit, integration, and E2E test suites.
- [Pippin (Chaos & Tooling Prober)](02-fellowship-agents/pippin.md) : MCP tool testing, edge case detection, and exploratory probing.

### [03. Skills Catalog](03-skills-catalog/overview.md)

- [Skills Overview](03-skills-catalog/overview.md) : Standard SKILL.md format, trigger matrix conventions, and 15 functional departments.
- [Workflow Skills](03-skills-catalog/workflow-skills.md) : Autonomous development, 5-stage engineering loop, PRD generator, and project onboarding.
- [Frontend Skills](03-skills-catalog/frontend-skills.md) : Design engineering, visual token extractors, accessibility auditing, and UI principles.
- [Backend Skills](03-skills-catalog/backend-skills.md) : API endpoint generator, route validation, database principles, and language standards.
- [Database Skills](03-skills-catalog/database-skills.md) : Database migration workflows, zero-downtime execution, and type synchronization.
- [Quality Skills](03-skills-catalog/quality-skills.md) : Automated test generation, testing pyramid discipline, and error handling.
- [Security Skills](03-skills-catalog/security-skills.md) : Security auditor, Agent Guard shields, and incident response procedures.
- [DevOps Skills](03-skills-catalog/devops-skills.md) : CI/CD deployment, Docker orchestration, and shell scripting principles.
- [AI Engineering Skills](03-skills-catalog/ai-engineering-skills.md) : Retrieval, agents, tools, and evaluation.
- [Architecture Skills](03-skills-catalog/architecture-skills.md) : System shape, API design, and decision records.
- [Business Skills](03-skills-catalog/business-skills.md) : Meetings, email, negotiation, and spreadsheets.
- [Career Skills](03-skills-catalog/career-skills.md) : Job search, cover letters, and offer checks.
- [Content Skills](03-skills-catalog/content-skills.md) : Writing rules, voice, and drafting.
- [Data Skills](03-skills-catalog/data-skills.md) : Checking analyses and reported numbers.
- [Prompting Skills](03-skills-catalog/prompting-skills.md) : Prompts, skill authoring, and corrections.
- [Research Skills](03-skills-catalog/research-skills.md) : Fact and citation checks, synthesis, and wikis.

### [04. Runtime Adapters](04-runtime-adapters/overview.md)

- [Adapters Overview](04-runtime-adapters/overview.md) : Universal transpilation pipeline and single-source-of-truth doctrine.
- [Desktop and IDE Tools](04-runtime-adapters/desktop-and-ide.md) : Cursor, Windsurf, Trae, Zed, VS Code, and Kiro.
- [CLI Coding Agents](04-runtime-adapters/cli-agents.md) : Claude Code, Cline, Codex, OpenCode, OpenClaw, and Pi.
- [Web and Model Interfaces](04-runtime-adapters/web-and-models.md) : Gemini, Copilot, Hermes, Kimi, Qwen, and Adal / CodeBuddy.
- [Runtime Scaffolds](runtime-scaffolds.md) : Verified per-runtime scaffold paths, official sources, and the needs-verification list.

### [05. Token Optimization (Caveman Mode)](05-token-optimization/caveman-mode.md)

- [Caveman Mode Guide](05-token-optimization/caveman-mode.md) : Conversational compression engine, compression levels (Lite, Full, Ultra), and sub-skills.
- [Token Benchmarks](05-token-optimization/token-benchmarks.md) : Measurement guidance. No published token-savings benchmark exists.

### [06. Safety and Governance](06-safety-and-governance/conflict-manager.md)

- [Agent Config Scan](05-security/agent-config-scan.md): Read-only selected-path review and diagnostics.
- [Runtime Support Tiers](04-runtime-adapters/runtime-tiers.md): Evidence and manual verification limits.
- [Conflict Manager](06-safety-and-governance/conflict-manager.md) : Zero unbacked destructive overwrites, SHA-256 validation, and timestamped backups.
- [Anti-Pattern Guard](06-safety-and-governance/anti-pattern-guard.md) : Prevention of 53 credit-killing anti-patterns and deterministic validation gates.

### [07. References & Authoritative Matrices](../references/)

- [The 20-Runtime Matrix](../references/runtime-matrix.md) : Complete comparison table of file paths, formats, frontmatter support, and slash command mappings.
- [Fellowship Authority Contracts](../references/fellowship-contracts.md) : Formal authority boundaries, file modification rules, and 5-phase handoff lifecycle.
- [Anti-Patterns Reference](../references/anti-patterns.md) : Comprehensive guide to the 60 credit-killing patterns across AI engineering workflows.
- [Docker Architecture & Sandboxing](../docker/README.md) : Production-grade, non-root isolated container instructions.
