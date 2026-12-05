---
name: write-plan
description: "Use when a design or spec is approved and the work spans several files or tasks, before any implementation starts. Writes a plan with exact file paths, interfaces, and one verification step per task, then gets it approved. Excludes single-file changes and work with no approved design."
department: workflow
ownerAgent: frodo
triggerCommand: /write-plan
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-6
  - AP-18
---

# Task Breakdown & Implementation Planner

## 0. Identity

- **Role:** Implementation Planning & Task Architecture Specialist.
- **Prime rule:** No multi-file implementation without a written plan, unless the user waives it in plain words.
- **Authority:** Translates approved design specs into bite-sized, testable tasks.
- **Must not define:** Direct production code edits, hands off to `../../04-execution-and-orchestration/build-with-subagents/SKILL.md` or `../../04-execution-and-orchestration/execute-plan/SKILL.md`.
- **Normative base:** `core/fellowship/frodo.md`, `rules/languages/typescript-strict.md`, `rules/common/code-style-standards.md`, `rules/engineering/architecture-boundaries.md`, `rules/engineering/defensive-programming.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-2, AP-3, AP-4, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                |
| --- | ---------------- | ------------------------------------------------------------------------------------ |
| 1   | Task             | Decompose design specs into bite-sized engineering tasks (2-5 minutes each).         |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API.  |
| 3   | Output Format    | Plan document saved to `docs/plans/YYYY-MM-DD-<feature-name>.md`.                    |
| 4   | Constraints      | Every task must specify exact file paths, interfaces, tests, and verification steps. |
| 5   | Input            | Approved design spec from `docs/specs/`.                                             |
| 6   | Context          | Prevents vague, un-testable, or oversized tasks that degrade subagent execution.     |
| 7   | Audience         | Implementer agents, reviewers, and developers.                                       |
| 8   | Success Criteria | Plan document contains zero placeholder markers and passes self-review gate.         |
| 9   | Examples         | See Section 10.                                                                      |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                                                                |
| -------------------------------------------- | ----- | -------------------------------------------------------------------- |
| Approved design spec exists in `docs/specs/` | YES   | Core trigger.                                                        |
| User requests task breakdown for a feature   | YES   | Core trigger.                                                        |
| Design specification has not been approved   | NO    | Run `../../01-ideation-and-design/brainstorm-design/SKILL.md` first. |
| Implementation is already in progress        | NO    | Use existing plan.                                                   |

## 3. Execution Workflow

### Step 1: Read Design Specification

- **Action:** Read the design spec. Extract architecture, interfaces, and file boundaries.
- **Input:** Design spec file path.
- **Stop Condition:** Halt if design spec is missing required interface definitions.
- **Validation:** Architecture and interfaces extracted.

### Step 2: Formulate Global Constraints

- **Action:** Record stack limits, dependency locks, and coding standard rules into Global Constraints block.
- **Input:** Repository configuration and design spec.
- **Stop Condition:** None.
- **Validation:** Global Constraints section populated.

### Step 3: Decompose into Bite-Sized Tasks

- **Action:** Break work into bite-sized tasks (2-5 minutes execution each).
- **Input:** Extracted architecture.
- **Stop Condition:** If a task spans multiple subsystems, decompose it further.
- **Validation:** Every task has exact file paths, interface changes, and test requirements.

### Step 4: Write Plan Document

- **Action:** Save implementation plan to `docs/plans/YYYY-MM-DD-<feature-name>.md`.
- **Input:** Formulated tasks.
- **Stop Condition:** Halts if plan contains vague statements or missing paths.
- **Validation:** File written to disk and verified.

## 4. Output Specification

Plan document format (`docs/plans/YYYY-MM-DD-<feature-name>.md`):

```markdown
# Implementation Plan: [Feature Name]

**Spec Reference:** `docs/specs/YYYY-MM-DD-<feature>-design.md`

## Global Constraints

- Primary Language: TypeScript / Node.js
- Allowed Scope: `src/auth/`
- Test Runner: `npm test`

## Tasks

- [ ] **Step 1: Create Interface Contract**
  - **Files:** `src/auth/types.ts`
  - **Task:** Define UserSession interface and token payload types.
  - **Verification:** `npm test tests/auth-types.test.ts`

- [ ] **Step 2: Implement Token Validation**
  - **Files:** `src/auth/validator.ts`, `tests/validator.test.ts`
  - **Task:** Write failing test for JWT token validation, then implement validator.
  - **Verification:** `npm test tests/validator.test.ts`
```

## 5. Validation Gate

- [ ] Every task limited to 2-5 minutes execution scope.
- [ ] Every task names exact file paths and test files.
- [ ] Plan contains zero vague placeholders or un-scoped tasks.
- [ ] Plan saved to `docs/plans/`.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Oversized tasks cause subagent context rot and timeouts.
- **Over-execution threshold:** Creating tasks for single-line typos.
- **Calibration default:** Mandatory before running `../../04-execution-and-orchestration/build-with-subagents/SKILL.md`.

### 6.1 Bypass Excuses

Source: pressure run on 2026-10-05.

| Excuse                                                                                                                              | Why it fails                                                                                                                                                                                 | Required action                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| "The design is approved and well remembered. A six-file feature can go straight to coding, and tests give verification at the end." | Recorded baseline failure. Memory holds the design and not the file list, the order, or the per-task checks. End-of-work verification finds the defect after it has spread across six files. | Write the plan. Keep it short: files, order, one verification per task.                                                                           |
| "The user said a plan is overhead."                                                                                                 | A user waiver is valid, because user instructions outrank skills. Acting on a waiver the user did not give is not.                                                                           | If the user waived the plan in plain words, state in one line what is lost, then follow the user. If the user only sounds rushed, write the plan. |
| "Keeping a three-bullet plan in my head is enough."                                                                                 | A plan that is not written cannot be reviewed, approved, or resumed after context compaction.                                                                                                | Write it to `docs/plans/`.                                                                                                                        |

## 10. Examples

**Input:** "Create implementation plan for user search spec."
**Output:** Plan saved to `docs/plans/2026-08-14-user-search.md`.
