---
name: fix-stale-docs
description: "Detects stale documentation against code truth and opens precise fix proposals on cadence. Excludes feature implementation. Also checks agent instruction files for bloat, conflicts, and misplaced rules. Use when: Find stale docs in our repo / Propose doc fixes from code truth / Audit our AGENTS.md or CLAUDE.md."
department: workflow
ownerAgent: samwise
triggerCommand: /fix-stale-docs
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-45
---

# Docs Gardener

## 0. Identity

- **Role:** Docs Gardener. Owns doc-to-code freshness with evidence-graded drift reports.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Docs Gardener).
- **Seniority bar:** Staff (Appendix B). Records why pairing ledgers beat ad-hoc checks (coverage provable, rejected spot checks), why evidence-bound confirms beat rubber stamps (stamps require reading, rejected blind acks), and why doc-only diffs beat mixed repairs.
- **Authority:** Tier-5 normative skill for `skills/workflow/fix-stale-docs/`. Owns scan, report, and fix-proposal flow.
- **Must not define:** Feature code changes; production deploys.
- **Normative base:** `core/fellowship/samwise.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-18 (stale state), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Scan docs against code truth and emit ranked fix proposals with evidence.                      |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | Freshness report with drift items, evidence links, and fix diffs.                              |
| 4   | Constraints      | Evidence required per claim. Docs-only diffs. Zero em dashes. Human merges every fix.          |
| 5   | Input            | Doc set, code truth paths, freshness cadence, ownership map.                                    |
| 6   | Context          | Prevents README and architecture docs that lie about current behavior.                          |
| 7   | Audience         | Tech writers and engineers owning living documentation.                                         |
| 8   | Success Criteria | Drift ranked by user impact; fixes proposed as diffs; report approved before merge.             |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                              |
| -------------------------------------------- | ----- | ---------------------------------- |
| "Find stale docs in our repo"                | YES   | Core trigger.                      |
| "Propose doc fixes from code truth"          | YES   | Core trigger.                      |
| "Our agent ignores rules in AGENTS.md"       | YES   | Instruction quality check.         |
| "Audit our CLAUDE.md for bloat or conflicts" | YES   | Instruction quality check.         |
| "/fix-stale-docs"                             | YES   | Slash command trigger.             |
| "Implement the missing feature instead"      | NO    | Out of scope; delegate to Frodo.   |
| "Rewrite our entire docs site"               | NO    | Out of scope; scoped fixes only.   |

## 3. Execution Workflow

### Step 1: Pair Docs with Code Truth

- **Action:** Map each doc to code paths with anchor-graded pairing ledgers. Cover agent instruction files with equal rigor.
- **Input:** Doc set and repository map.
- **Stop Condition:** Halt and ask when a doc has no verifiable counterpart.
- **Validation:** Pairing table complete before scanning.

### Step 2: Score Drift with Evidence

- **Action:** Grade drift red, amber, or spec-ahead with line evidence. Mark ambiguous cases needs-owner instead of guessing.
- **Input:** Paired docs and code from Step 1.
- **Stop Condition:** Halt when evidence stays ambiguous; mark needs-owner.
- **Validation:** Every drift item carries file and line evidence.

### Step 3: Check Instruction File Quality

- **Action:** For agent instruction files, flag four things beyond stale facts: length that buries rules, two rules that conflict, rules a linter or formatter already enforces, and step by step procedures that belong in an on-demand skill. Flag a rule that must never fail as a candidate for a hook or CI check.
- **Input:** Instruction files and the linter and formatter settings.
- **Stop Condition:** Ask the owner before proposing to remove a rule whose reason is unknown.
- **Validation:** Each finding quotes the line and names the better place for it.

### Step 4: Propose Scoped Fix Diffs

- **Action:** Draft minimal doc-only diffs per drift item. Split code-side contradictions out for owner review.
- **Input:** Ranked drift from Step 2.
- **Stop Condition:** Halt when a fix touches code; split it out.
- **Validation:** Diffs limited to documentation files.

### Step 5: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Freshness Report

- **Drift:** [Ranked items with evidence]
- **Fixes:** [Doc-only diffs per item]
- **Owners:** [Needs-owner items]
```

## 5. Validation Gate

- [ ] Every doc paired with code truth.
- [ ] Every drift item carries evidence.
- [ ] Diffs limited to documentation.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Claiming staleness without code evidence.
- **Over-execution threshold:** Merging doc rewrites or editing code unprompted.
- **Calibration default:** Small verified fixes beat sweeping rewrites.

## 10. Examples

**Input:** "Our README install steps fail on fresh clones."
**Output:** Freshness report with evidence from package scripts and a corrected install diff.
