# Session: Visual Fellowship system design

## Scope

- Add the missing system-level design artifact under the approved context directory.
- Link it from system architecture without changing approved domain boundaries.
- Preserve the planning-only scope and existing unverified gates.

## Decisions

- Keep system-architecture.md authoritative for domain ownership and architecture decisions.
- Use system-design.md for component placement, trust boundaries, lifecycle, data flow, and responsive desktop behavior.
- Keep API, database, security, design-system, feasibility, backlog, and test details in their owning documents.
- Preserve fail-closed behavior for unverified OS execution profiles.
- Keep application implementation unauthorized.

## Files and evidence

- Added projects/sauron-visual-fellowship/context/core-domains/system-design.md.
- Linked system-design.md from system-architecture.md.
- Updated Second Brain status, open items, and lessons.
- Used ConflictManager for existing-file updates and create-only writes for new files.
- No application source, application folders, dependencies, or tests were created or run.
