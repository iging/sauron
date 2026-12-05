# Session: Core domain system-design template

## Scope

- Add a reusable system-design template under context/core-domains.
- Update define-core-domains to generate it for systems with cross-component design needs.
- Clarify the boundary with system-architecture and existing contract templates.

## Decisions

- System Architecture owns high-level topology, domain and module ownership, stack choices, dependency rules, and architecture invariants.
- System Design owns runtime component responsibilities, trust interactions, critical workflow sequences, and failure or lifecycle flows.
- API, database, security, state, error, observability, performance, deployment, backlog, and testing templates remain authoritative for their details.
- Generate system-design.md when multiple processes, trust boundaries, asynchronous workflows, or provider integrations justify it.
- Visual Fellowship meets the system-design inclusion criteria.

## Files and evidence

- Added context/core-domains/system-design.md.
- Updated context/core-domains/system-architecture.md to mark its pipeline section as a high-level summary.
- Aligned the Visual Fellowship execution and Context Manifest start sequence across API, schema, backlog, and test documents.
- Updated skills/workflow/define-core-domains/SKILL.md to version 3.2.0.
- Updated Second Brain status, open items, and lessons.
- Used ConflictManager for existing-file updates and create-only writes for new templates and session notes.
- No application directories, source code, dependencies, or tests were created or run.
