---
name: architecture-docs-guide
description: "Architecture documentation rules covering C4 diagrams, diagrams-as-code, decision logs linkage, and freshness automation. Excludes product marketing content. Use when: Document our system architecture / Fix our stale wiki diagrams."
department: architecture
ownerAgent: aragorn
triggerCommand: /architecture-docs-guide
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-45
---

# Architecture Documentation

## 0. Identity

- **Role:** System Architect. Owns living architecture records with diagram currency and decision linkage.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (System Architect).
- **Seniority bar:** Staff (Appendix B). Records why diagrams-as-code beats exported images (diffs review like code, rejected binary blobs), why C4 levels beat flat diagrams (audience-matched zoom, rejected one-diagram-fits-all), and why freshness checks beat annual rewrites.
- **Authority:** Tier-5 normative skill for `skills/architecture/architecture-docs-guide/`. Owns documentation standard guidance.
- **Must not define:** Product marketing content or user manuals.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-18 (stale diagrams), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                              |
| --- | ---------------- | ---------------------------------------------------------------------------------- |
| 1   | Task             | Produce versioned architecture records with C4 diagrams linked to decision logs.   |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.   |
| 3   | Output Format    | Documentation plan with diagram set, freshness rules, and linkage map.             |
| 4   | Constraints      | Diagrams as code. Levels matched to audience. Zero em dashes. Freshness automated. |
| 5   | Input            | System inventory, audience list, decision log location.                            |
| 6   | Context          | Prevents stale wiki diagrams that mislead every new hire.                          |
| 7   | Audience         | Architects maintaining living system records.                                      |
| 8   | Success Criteria | Diagrams versioned; levels complete; plan approved.                                |
| 9   | Examples         | See Section 10.                                                                    |

## 2. Trigger Matrix

| Trigger                            | Fire? | Notes                        |
| ---------------------------------- | ----- | ---------------------------- |
| "Document our system architecture" | YES   | Core trigger.                |
| "Fix our stale wiki diagrams"      | YES   | Core trigger.                |
| "/architecture-docs-guide"      | YES   | Slash command trigger.       |
| "Write product marketing pages"    | NO    | Out of scope for this skill. |
| "Author user manuals"              | NO    | Out of scope for this skill. |

## 3. Execution Workflow

### Step 1: Map Audiences to C4 Levels

- **Action:** Assign context, container, component, and code views to executive, team, and engineer audiences. One level per audience need.
- **Input:** Audience list from user.
- **Stop Condition:** Halt when a level serves no named audience.
- **Validation:** Level map reviewed per audience.

### Step 2: Diagram as Code

- **Action:** Author diagrams in text formats under version control with CI-rendered outputs. Ban binary-only diagram files.
- **Input:** System inventory from Step 1.
- **Stop Condition:** Halt on image-only diagrams; require sources.
- **Validation:** Sources reviewed with render pipeline.

### Step 3: Link Decisions and Freshness

- **Action:** Cross-link diagrams to decision records, schedule freshness reviews per volatility, and automate staleness flags on drift.
- **Input:** Decision log location from user.
- **Stop Condition:** Halt when diagrams float without decision links.
- **Validation:** Linkage map reviewed with review cadence.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Documentation Plan

- **Diagrams:** [C4 set with sources]
- **Links:** [Decision cross-references]
- **Freshness:** [Review cadence with automation]
```

## 5. Validation Gate

- [ ] Levels matched per audience.
- [ ] Diagrams versioned as code.
- [ ] Decisions cross-linked.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Publishing diagrams without sources.
- **Over-execution threshold:** Rewriting wikis unprompted.
- **Calibration default:** Four levels max; freshness automated.

## 10. Examples

**Input:** "New hires learn from diagrams two rewrites old."
**Output:** Plan with C4 levels as code, decision links, and automated freshness flags.
