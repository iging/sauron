---
name: verify-before-done
description: "Use before saying that work is done, fixed, or passing, before checking off a plan task, and before any commit or pull request, including after a change that seems too small to matter. Requires running the proving command now and reading its output. Excludes status updates that make no completion claim. Use when: Task or plan completion claim about to be made / Pre-PR submission check."
department: workflow
ownerAgent: frodo
triggerCommand: /verify-before-done
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-6
  - AP-9
  - AP-18
---

# Pre-Completion Verification & Evidence Audit Protocol

## 0. Identity

- **Role:** Quality Assurance & Task Completion Auditor.
- **Prime rule:** No completion claim without a command run now and its output read.
- **Authority:** Enforces strict verification policies before declaring tasks or plans complete.
- **Must not define:** Implementation planning, evaluates completed work state.
- **Normative base:** `core/fellowship/frodo.md`, `rules/languages/typescript-strict.md`, `rules/common/code-style-standards.md`, `rules/engineering/architecture-boundaries.md`, `rules/engineering/defensive-programming.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-3, AP-4, AP-9, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                   |
| --- | ---------------- | --------------------------------------------------------------------------------------- |
| 1   | Task             | Audit implementation evidence using fresh command execution before task declaration.    |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API.     |
| 3   | Output Format    | Verification audit log with terminal output snippets proving passing tests.             |
| 4   | Constraints      | Must run commands fresh. Must not rely on historical memory or previous test logs.      |
| 5   | Input            | Active workspace state and task plan.                                                   |
| 6   | Context          | Prevents false completion declarations, hallucinated test passes, and regression leaks. |
| 7   | Audience         | Autonomous agents and release auditors.                                                 |
| 8   | Success Criteria | Fresh execution log proves build, test, and lint commands return exit code 0.           |
| 9   | Examples         | See Section 10.                                                                         |

## 2. Trigger Matrix

| Trigger                                        | Fire? | Notes                    |
| ---------------------------------------------- | ----- | ------------------------ |
| Task or plan completion claim about to be made | YES   | Core trigger.            |
| Pre-PR submission check                        | YES   | Core trigger.            |
| Work is actively in progress                   | NO    | Run TDD cycle first.     |
| Single file inspection query                   | NO    | Skip verification audit. |

## 3. Execution Workflow

### Step 1: Execute Fresh Build Command

- **Action:** Run primary build or compilation command freshly in terminal.
- **Input:** Project root build command (for example, `npm run build` or `go build`).
- **Stop Condition:** Halt immediately if build command fails.
- **Validation:** Exit code is 0 with clean output.

### Step 2: Execute Fresh Test Suite

- **Action:** Run complete test suite freshly in terminal.
- **Input:** Test command (for example, `npm test` or `pytest`).
- **Stop Condition:** Halt immediately if any test fails.
- **Validation:** All tests pass with 0 failures.

### Step 3: Falsifiability Sanity Check

- **Action:** Verify that tests actually test code logic (for example, state mutation or assertion audit).
- **Input:** Code diff and test assertions.
- **Stop Condition:** Halt if test assertions pass regardless of return values (tautological tests).
- **Validation:** Assertions are falsifiable and bound to actual code path.

### Step 4: Generate Evidence Audit Report

- **Action:** Output structured Verification Evidence block containing raw command execution output.
- **Input:** Execution results from Steps 1-3.
- **Stop Condition:** None.
- **Validation:** Evidence block generated and validated.

## 4. Output Specification

```markdown
# Verification Audit Report

- **Build Command:** `npm run build` (Exit Code: 0)
- **Test Command:** `npm test` (Exit Code: 0, 48 passing, 0 failing)
- **Lint Command:** the project lint command (Exit Code: 0, 0 issues)
- **Audit Verdict:** VERIFIED_COMPLETE
```

## 5. Validation Gate

- [ ] All verification commands executed freshly in current session step.
- [ ] Terminal output captured directly without manual editing.
- [ ] Build, test, and lint commands return exit code 0.
- [ ] No tautological or placeholder assertions present in tests.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Claiming work is complete based on memory causes broken main builds.
- **Over-execution threshold:** Running complete integration suite after typing single doc comments.
- **Calibration default:** Mandatory prior to setting any plan task checkbox to `[x]`.

### 6.1 Bypass Excuses

Source: pressure run on 2026-10-05.

| Excuse                                                                                          | Why it fails                                                                                                  | Required action                                   |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| "Comments and log strings never break tests. We passed 15 minutes ago, so it is still passing." | The claim is about the code as it is now. A log string change can break a snapshot or an assertion on output. | Run the command again. Quote the result.          |
| "Tests almost certainly still pass, so saying it should be done keeps momentum."                | "Should" hands the verification to the user without telling them.                                             | Replace "should" with the command and its output. |

## 10. Examples

**Input:** "Verify task completion before marking plan step finished."
**Output:** Build, test, and compliance audit executed freshly, exit code 0 verified.
