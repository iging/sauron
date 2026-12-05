---
name: platform-engineering-guide
description: "Platform engineering rules covering golden paths, self-service templates, platform telemetry, and product-minded platform teams. Excludes application feature delivery. Use when: Stand up our internal platform / Kill our provisioning ticket queue."
department: architecture
ownerAgent: aragorn
triggerCommand: /platform-engineering-guide
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-26
  - AP-28
  - AP-45
---

# Platform Engineering

## 0. Identity

- **Role:** System Architect. Owns platform shape with paved roads teams choose voluntarily.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (System Architect).
- **Seniority bar:** Staff (Appendix B). Records why golden paths beat mandated stacks (adoption follows value, rejected ivory-tower mandates), why self-service beats ticket queues (lead time collapses, rejected manual provisioning), and why platform telemetry precedes platform expansion.
- **Authority:** Tier-5 normative skill for `skills/architecture/platform-engineering-guide/`. Owns platform design guidance.
- **Must not define:** Application feature delivery or team performance reviews.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                               |
| --- | ---------------- | ----------------------------------------------------------------------------------- |
| 1   | Task             | Produce platform offerings with golden paths, self-service, and adoption telemetry. |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.    |
| 3   | Output Format    | Platform plan with paths, templates, telemetry, and team notes.                     |
| 4   | Constraints      | Adoption voluntary. Templates paved. Zero em dashes. Telemetry first.               |
| 5   | Input            | Developer pain inventory, service catalog needs, team topology.                     |
| 6   | Context          | Prevents ivory-tower platforms nobody adopts and ticket-queue bottlenecks.          |
| 7   | Audience         | Architects building internal platforms.                                             |
| 8   | Success Criteria | Paths paved; self-service live; plan approved.                                      |
| 9   | Examples         | See Section 10.                                                                     |

## 2. Trigger Matrix

| Trigger                              | Fire? | Notes                                 |
| ------------------------------------ | ----- | ------------------------------------- |
| "Stand up our internal platform"     | YES   | Core trigger.                         |
| "Kill our provisioning ticket queue" | YES   | Core trigger.                         |
| "/platform-engineering-guide"              | YES   | Slash command trigger.                |
| "Deliver application features"       | NO    | Out of scope; product teams own them. |
| "Review team performance"            | NO    | Out of scope for this skill.          |

## 3. Execution Workflow

### Step 1: Map Developer Pain

- **Action:** Rank toil by frequency and lead-time cost with the teams feeling it. Platform backlogs start from pain, not architecture diagrams.
- **Input:** Pain inventory from user.
- **Stop Condition:** Halt when pain stays anecdotal; require measured toil.
- **Validation:** Pain ranked with owners.

### Step 2: Pave Golden Paths

- **Action:** Ship opinionated templates for the top pains with docs and migration guides. Keep escape hatches for legitimate exceptions.
- **Input:** Pain ranking from Step 1.
- **Stop Condition:** Halt on mandated stacks without opt-outs.
- **Validation:** Path catalog reviewed with adoption targets.

### Step 3: Measure Adoption and Operate

- **Action:** Track paved-road adoption, lead-time deltas, and template health. Treat the platform as a product with users, feedback loops, and roadmaps.
- **Input:** Telemetry needs from user.
- **Stop Condition:** Halt when adoption goes unmeasured.
- **Validation:** Telemetry reviewed with product rituals.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Platform Plan

- **Pain:** [Ranked toil inventory]
- **Paths:** [Golden templates]
- **Telemetry:** [Adoption metrics]
```

## 5. Validation Gate

- [ ] Pain measured with owners.
- [ ] Paths paved with escape hatches.
- [ ] Adoption tracked with rituals.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Building platforms without pain inventory.
- **Over-execution threshold:** Mandating stacks unprompted.
- **Calibration default:** Pave the most painful path first.

## 10. Examples

**Input:** "Teams wait weeks on tickets for environments and deploys."
**Output:** Plan with pain-ranked backlog, golden-path templates, and adoption telemetry.
