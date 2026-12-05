---
name: micro-frontend-guide
description: "Micro-frontend rules covering team-size thresholds, module federation contracts, error isolation, and independent deploy pipelines. Excludes monolith rewrites. Use when: Split our frontend for 6 teams / Fix shared React breakage."
department: frontend
ownerAgent: aragorn
triggerCommand: /micro-frontend-guide
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-26
  - AP-28
  - AP-45
---

# Micro Frontends

## 0. Identity

- **Role:** System Architect. Owns federated UI shape with team boundaries and runtime contracts.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (System Architect).
- **Seniority bar:** Staff (Appendix B). Records why monoliths win under three teams (coordination cheaper than infrastructure, rejected premature federation), why singleton contracts beat shared-everything (one React or hooks break, rejected loose sharing), and why error boundaries precede federation (remotes fail independently, rejected white-screen shells).
- **Authority:** Tier-5 normative skill for `skills/frontend/micro-frontend-guide/`. Owns federation guidance.
- **Must not define:** Backend service decomposition.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                         |
| --- | ---------------- | --------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce federated architectures justified by team scale with isolated failure domains.        |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.              |
| 3   | Output Format    | Federation plan with boundaries, contracts, isolation, and pipeline notes.                    |
| 4   | Constraints      | Teams justify split. Singletons contracted. Zero em dashes. Remotes independently deployable. |
| 5   | Input            | Team count, deploy pain, domain map, shared dependency inventory.                             |
| 6   | Context          | Prevents distributed monoliths that cost more than the coupling they remove.                  |
| 7   | Audience         | Architects scaling frontend organizations.                                                    |
| 8   | Success Criteria | Boundaries justified; contracts versioned; plan approved before splitting.                    |
| 9   | Examples         | See Section 10.                                                                               |

## 2. Trigger Matrix

| Trigger                             | Fire? | Notes                               |
| ----------------------------------- | ----- | ----------------------------------- |
| "Split our frontend for 6 teams"    | YES   | Core trigger.                       |
| "Fix shared React breakage"         | YES   | Core trigger.                       |
| "/micro-frontend-guide"                  | YES   | Slash command trigger.              |
| "Split our 2-team app preemptively" | NO    | Refused; monolith wins below three. |
| "Decompose backend services"        | NO    | Out of scope for this skill.        |

## 3. Execution Workflow

### Step 1: Justify the Split

- **Action:** Measure deploy pain, team count, and cadence divergence. Proceed only past the coordination threshold with a pilot domain mapped.
- **Input:** Team count and deploy pain evidence.
- **Stop Condition:** Halt below threshold; recommend monolith with ownership.
- **Validation:** Justification recorded with pilot scope.

### Step 2: Contract Sharing Explicitly

- **Action:** Declare singleton framework packages with version ranges, version manifests for negotiation, and event or URL channels for cross-remote state. Ban shared global stores.
- **Input:** Shared dependency inventory.
- **Stop Condition:** Halt on unversioned sharing; require contracts.
- **Validation:** Contract table reviewed with singleton list.

### Step 3: Isolate Failures and Pipelines

- **Action:** Wrap every remote in error boundaries with fallbacks, version remote entries for instant rollback, and wire independent per-remote pipelines with health-triggered reverts.
- **Input:** Reliability targets from user.
- **Stop Condition:** Halt when remotes lack fallbacks; require them.
- **Validation:** Isolation proof reviewed per remote.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Federation Plan

- **Justification:** [Threshold evidence]
- **Contracts:** [Singleton table]
- **Isolation:** [Fallbacks with pipelines]
```

## 5. Validation Gate

- [ ] Split justified by team scale.
- [ ] Sharing contracted with versions.
- [ ] Remotes isolated with fallbacks.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Federating without team-scale justification.
- **Over-execution threshold:** Splitting codebases unprompted.
- **Calibration default:** One pilot remote first; scale on metrics.

## 10. Examples

**Input:** "Six teams block each other on one frontend deploy."
**Output:** Plan with pilot remote, singleton contracts, error isolation, and independent pipelines.
