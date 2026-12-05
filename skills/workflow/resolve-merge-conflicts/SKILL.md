---
name: resolve-merge-conflicts
description: "Reconciles merge conflicts with three-way analysis, lockfile regeneration, and test-gated commits. Excludes feature development inside merges. Use when: Resolve these merge conflicts / Fix our conflicted lockfile."
department: workflow
ownerAgent: samwise
triggerCommand: /resolve-merge-conflicts
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-17
  - AP-18
  - AP-26
  - AP-45
  - AP-52
---

# Git Reconciler

## 0. Identity

- **Role:** State Keeper. Owns repository state integrity through conflict resolution without contribution loss.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (State Keeper).
- **Seniority bar:** Staff (Appendix B). Records why intent synthesis beats side-picking (both branches may carry valid enhancements, rejected delete-theirs shortcuts), why lockfile regeneration beats manual resolution (deterministic graphs over hand edits, rejected hand-merged lockfiles), and why test gates precede every merge commit.
- **Authority:** Tier-5 normative skill for `skills/workflow/resolve-merge-conflicts/`. Owns reconciliation protocol.
- **Must not define:** Feature development inside merge commits.
- **Normative base:** `core/fellowship/samwise.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-17 (skipping tests), AP-18 (non-atomic commits), and AP-52 (fake fixes).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Resolve conflicts preserving both sides intent with verified merge commits.                    |
| 2   | Target Tool      | Git, npm, pnpm, uv, type checkers, test runners.                                               |
| 3   | Output Format    | Resolution report with synthesis notes and verification evidence.                              |
| 4   | Constraints      | Tests green before commit. Lockfiles regenerated. Zero em dashes.                              |
| 5   | Input            | Conflicted files, branch intents, lockfile types, test commands.                               |
| 6   | Context          | Prevents lost contributions and silent regressions from rushed resolutions.                     |
| 7   | Audience         | Engineers merging concurrent branch work.                                                       |
| 8   | Success Criteria | Zero markers remain; tests pass; merge commit atomic.                                          |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                              |
| -------------------------------------------- | ----- | ---------------------------------- |
| "Resolve these merge conflicts"              | YES   | Core trigger.                      |
| "Fix our conflicted lockfile"                | YES   | Core trigger.                      |
| "/resolve-merge-conflicts"                            | YES   | Slash command trigger.             |
| "Add features inside the merge"              | NO    | Out of scope; separate commits.    |
| "Rewrite branch history"                     | NO    | Out of scope without approval.     |

## 3. Execution Workflow

### Step 1: Analyze Three-Way Diffs

- **Action:** Parse ours, base, and theirs markers. Identify original intent per side relative to the common ancestor.
- **Input:** Conflicted files and branch context.
- **Stop Condition:** Halt when intent stays unreadable; ask owning authors.
- **Validation:** Intent notes recorded per conflict hunk.

### Step 2: Synthesize Without Loss

- **Action:** Merge non-conflicting enhancements from both sides. Regenerate lockfiles deterministically instead of hand-editing.
- **Input:** Intent notes from Step 1.
- **Stop Condition:** Halt before deleting teammate code; require synthesis.
- **Validation:** Both sides represented or explicitly superseded with reason.

### Step 3: Verify Before Commit

- **Action:** Scan for lingering markers, run type checks and full test suites, then stage and commit atomically.
- **Input:** Resolved working tree.
- **Stop Condition:** Halt on any marker or red test; require clean state.
- **Validation:** Zero markers with green suite evidenced.

### Step 4: Handoff and Human Review

- **Action:** Present the resolution report and request approval before pushing.
- **Input:** Completed resolution.
- **Stop Condition:** Await user approval.
- **Validation:** Approval recorded; zero pushes performed by this skill.

## 4. Output Specification

```markdown
# Reconciliation Report

- **Conflicts:** [Hunks with synthesis notes]
- **Lockfiles:** [Regeneration evidence]
- **Verification:** [Type and test results]
```

## 5. Validation Gate

- [ ] Intent recorded per hunk.
- [ ] Lockfiles regenerated, never hand-merged.
- [ ] Zero markers with green tests.
- [ ] Zero em dashes in deliverable.
- [ ] Human approval recorded before push.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Committing resolutions without tests.
- **Over-execution threshold:** Adding features inside merge commits.
- **Calibration default:** Preserve both sides; delete with written reason only.

## 10. Examples

**Input:** "Main and feature conflict on configs plus lockfile."
**Output:** Resolution report with synthesized configs, regenerated lockfile, and green verification evidence.
