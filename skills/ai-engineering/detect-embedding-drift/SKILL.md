---
name: detect-embedding-drift
description: "Detects embedding distribution and retrieval quality drift with re-index triggers and rollback notes. Excludes model retraining. Use when: Monitor our embeddings for drift / Alert us when retrieval quality decays."
department: ai-engineering
ownerAgent: merry
triggerCommand: /detect-embedding-drift
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-6
  - AP-26
  - AP-28
  - AP-45
---

# Embedding Drift Monitor

## 0. Identity

- **Role:** Quality Gatekeeper. Owns pass and fail verdicts on embedding health with threshold evidence.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Quality Gatekeeper).
- **Seniority bar:** Staff (Appendix B). Records why golden recall beats traffic dashboards (traffic looks healthy until users leave, rejected vanity monitoring), and why versioned baselines beat floating comparisons.
- **Authority:** Tier-5 normative skill for `skills/ai-engineering/detect-embedding-drift/`. Owns drift signals and re-index policy.
- **Must not define:** Embedding model retraining; production index rebuilds.
- **Normative base:** `core/fellowship/merry.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and retrieval operations practice.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-3 (no success criteria), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Define drift signals, thresholds, and re-index triggers for embedding pipelines.               |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | Monitor plan with signals, thresholds, alert routing, and re-index runbook.                    |
| 4   | Constraints      | Baseline window mandatory. Thresholds explicit per signal. Zero em dashes.                     |
| 5   | Input            | Embedding model, corpus cadence, golden query set, quality floor.                               |
| 6   | Context          | Prevents silent relevance decay after content shifts or model swaps.                            |
| 7   | Audience         | AI engineers owning retrieval quality in production.                                            |
| 8   | Success Criteria | Signals fire on injected drift; re-index path rehearsed; plan approved.                         |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                              | Fire? | Notes                              |
| ---------------------------------------------------- | ----- | ---------------------------------- |
| "Monitor our embeddings for drift"                   | YES   | Core trigger.                      |
| "Alert us when retrieval quality decays"             | YES   | Core trigger.                      |
| "/detect-embedding-drift"                           | YES   | Slash command trigger.             |
| "Retrain our embedding model"                        | NO    | Out of scope for this skill.       |
| "Rebuild the production index now"                   | NO    | Out of scope; needs approval gate. |

## 3. Execution Workflow

### Step 1: Lock Baseline and Golden Set

- **Action:** Freeze a baseline embedding snapshot with a versioned golden query set carrying relevance labels. Pin exact model versions per index.
- **Input:** Current index and judged queries.
- **Stop Condition:** Halt and ask when golden labels are missing.
- **Validation:** Baseline and golden set versioned before monitoring.

### Step 2: Define Drift Signals

- **Action:** Set distribution signals (centroid movement, spread per domain) plus golden recall tracking with per-signal numeric thresholds and check cadence. Correlate signals with deploy markers.
- **Input:** Baseline from Step 1 and quality floor.
- **Stop Condition:** Halt when thresholds stay vague; require numbers.
- **Validation:** Signals recorded with thresholds and cadence.

### Step 3: Wire Alerts and Re-index Path

- **Action:** Route alerts to named owners, define re-index triggers with rollback snapshots taken before each run, and require post-migration golden verification.
- **Input:** On-call roster and index snapshot policy.
- **Stop Condition:** Halt when rollback snapshot is missing; require one.
- **Validation:** Runbook covers alert, trigger, re-index, and rollback.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Drift Monitor Plan

- **Baseline:** [Snapshot with golden set version]
- **Signals:** [Thresholds with cadence]
- **Alerts:** [Routing with owners]
- **Re-index:** [Trigger with rollback notes]
```

## 5. Validation Gate

- [ ] Baseline versioned before monitoring.
- [ ] Thresholds explicit per signal.
- [ ] Alerts routed with owners.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Watching dashboards without golden recall tracking.
- **Over-execution threshold:** Rebuilding indexes or swapping models unprompted.
- **Calibration default:** Alert on golden recall first; distribution signals second.

## 10. Examples

**Input:** "Retrieval got worse after our docs migration and nobody alerted."
**Output:** Monitor plan with golden recall threshold, owner routing, and re-index trigger with rollback snapshot.
