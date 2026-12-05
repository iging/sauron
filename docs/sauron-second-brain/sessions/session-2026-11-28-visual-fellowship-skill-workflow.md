# Session: Visual Fellowship skill workflow and renderer stack

## Scope

- Continue the approved Visual Fellowship architecture planning.
- Add contributor skill guidance, clarify Prompt Master use, evaluate requested code-quality skills, and formalize the spec-first plus TDD contributor workflow. Do not start application implementation.

## Findings

- The renderer stack proposal is Electron, React, TypeScript, Tailwind CSS v4 as a styling candidate, Canvas 2D for the pixel-art scene, and Vite as the preferred working bundler candidate pending Electron package integration review.
- Prompt Master is task-intake preprocessing for qualifying brain dumps or explicit restructuring requests. Clear requests proceed directly. It is not a replacement for provider prompts or an agent-to-agent communication channel. Every execution receives a provider request assembled from workspace-scoped task context. Handoffs remain explicit, persisted, and mediated by Work Orchestration.
- If normalized briefs are included in MVP, define a schema that preserves both the original request and the accepted structured brief. The current Task goal_ref is only a reference.
- Next.js remains conditional because the approved product is a local desktop application with a Local Execution Host.
- Sauron skills apply by task trigger. Lean Code and TDD complement each other. TDD covers production-code changes, while Handoff applies to session or contributor transfers.
- Contributor engineering skills do not automatically load into all nine runtime agents. Install selected contributor skills into .agents/skills and .claude/skills through the Sauron CLI when Claude Code support is included.
- Inspected design-principles, error-handling, testing-principles, write-a-test, and design-patterns. Use each by its trigger. Do not use design-patterns as a catalog-wide mandate.
- The test preference is interpreted as keeping test files outside src/ but inside package-owned tests/ directories. The existing repository-root tests/ belongs to Sauron Core, so the Visual Fellowship suite should not be mixed into it.

## Artifacts

- Updated projects/sauron-visual-fellowship/context/core-domains/engineering-rules.md.
- Updated projects/sauron-visual-fellowship/context/core-domains/technical-feasibility-plan.md.
- Updated projects/sauron-visual-fellowship/context/core-domains/testing-strategy.md for spec-driven task inputs, TDD, boundary-specific evidence, and test file placement.
- Updated the text-only folder proposal with package-owned test directories outside src/.
- Updated the R-09 skill evidence row in projects/sauron-visual-fellowship/context/core-domains/task-backlog.md.

## Evidence and limits

- Read the named architecture, frontend, design-engineering, TDD, Handoff, Lean Code, writing-rules, design-principles, error-handling, testing-principles, write-a-test, and design-patterns skills. Read testing-pyramid-standards.md, the Electron testing reference, and the existing Testing Strategy. The Electron reference examples using --no-sandbox and renderer Node integration conflict with the approved security baseline and must not be copied.
- Read design-engineering identity, screen, motion, UI lint, responsive screenshot, and conditional layout-fix sub-skills.
- Reviewed the Sauron runtime scaffold and skill-install documentation.
- Reviewed official Electron, Next.js, Vite, Tailwind, and Electron Forge documentation. Current Vite guidance lists 8.4 as receiving regular patches and requires Node.js 20.19+ or 22.12+; the Sauron Vite skill describes Vite 6.x, so version-specific rules need rechecking. Electron Forge Vite integration status needs rechecking when versions are selected. Vite transpiles TypeScript but does not type-check it, so keep a separate typecheck.
- Updated the System Architecture, Engineering Rules, and Technical Feasibility Plan for the Prompt Master task-intake boundary and preferred Vite bundler candidate. Updated Second Brain status, open items, and lessons.
- No application folders, source code, dependencies, feasibility experiments, or tests were changed or run. Documentation-only edits were made.
- ConflictManager wrote the context updates and created backups. The manifest records managed-file metadata.

## Open decision

- Test placement is recommended as package-owned tests/ outside src/ and separate from Core tests. Confirm whether this matches the user's intended “outside directory” boundary. Electron test runner selection and secure harness validation remain open. The renderer, styling, and bundler integration remain unapproved. Implementation is not ready until feasibility gates pass and the user explicitly authorizes it.
