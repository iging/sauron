# Session: Visual Fellowship agent instructions

Date: 2026-11-29

## Scope

Add project-specific rules to the Visual Fellowship `AGENTS.md` and `CLAUDE.md` after user approval of the agent-config-generator Step 2 exception.

## Decisions

- Use the stack recorded in `context/core-domains/technical-feasibility-plan.md` as a plan, not an implemented stack.
- Keep application build, test, and run commands undefined until an app package exists.
- Defer the requested code-style snippet until app source exists. Do not use the Sauron harness YAML as an application code example.
- Preserve both Sauron-managed blocks. Keep project-specific instructions outside their markers.
- Preserve the existing Sauron-generated `CLAUDE.md` content even though its total line count exceeds the generator skill target.

## Changes

- Added Visual Fellowship status, source-of-truth paths, skill workflow, and planned-stack rules to `AGENTS.md`.
- Added provider preference precedence, user-owned authentication and billing, workspace isolation, fail-closed writes, security, local data, event-backed visualization, accessibility, and release constraints.
- Added a Claude Code import of `AGENTS.md` and concise Claude-specific project notes.

## Verification

- `AGENTS.md` contains 107 lines and remains under the 150-line limit.
- `CLAUDE.md` contains 56 lines. Its Sauron-managed block remains intact by user approval.
- Each file has exactly one Sauron managed-block marker pair.
- Referenced TDD and design-engineering skill files exist in `.agents/skills/`.

## Open items

- Add a representative code-style snippet and exact app commands after the first app package and source files exist.
- Application implementation remains unauthorized.
