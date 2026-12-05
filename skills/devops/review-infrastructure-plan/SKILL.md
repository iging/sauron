---
name: review-infrastructure-plan
description: "Read a Terraform, Pulumi, CloudFormation, Helm, or Kubernetes change preview and flag what will be destroyed, replaced, widened, or exposed before anyone applies it. Use when: Review this plan before apply / What will this change delete / Is this rollout safe."
department: devops
ownerAgent: legolas
triggerCommand: /review-infrastructure-plan
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-26
  - AP-28
  - AP-44
  - AP-45
---

# Review Infrastructure Plan

## 0. Identity

- **Role:** Diagnostic Analyst. Owns classification of planned changes with the evidence lines.
- **Authority:** Tier-5 normative skill for `skills/devops/review-infrastructure-plan/`.
- **Must not define:** Infrastructure authoring (`terraform-guide`, `helm-guide`) or the apply itself.
- **Normative base:** `core/fellowship/legolas.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks apply or destroy during a review.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                           |
| --- | ---------------- | ------------------------------------------------------------------------------- |
| 1   | Task             | Say what a pending change will do and what needs explicit approval.             |
| 2   | Target Tool      | Any agent runtime with the preview output or a read only preview command.      |
| 3   | Output Format    | A verdict with named resources and reasons.                                     |
| 4   | Constraints      | Read only. Never apply, destroy, import, or edit state.                         |
| 5   | Input            | Plan, preview, change set, or diff output and the target environment.           |
| 6   | Context          | A replaced database or bucket can lose data even when the change looks small.   |
| 7   | Audience         | Anyone about to apply infrastructure changes.                                   |
| 8   | Success Criteria | Every delete and replace is named before approval is asked.                     |
| 9   | Examples         | See Section 10.                                                                 |

## 2. Trigger Matrix

| Trigger                                  | Fire? | Notes                              |
| ---------------------------------------- | ----- | ---------------------------------- |
| "Review this plan before apply"          | YES   | Core trigger.                      |
| "What will this change delete"           | YES   | Core trigger.                      |
| "Is this rollout safe"                   | YES   | Core trigger.                      |
| "/review-infrastructure-plan"            | YES   | Slash command trigger.             |
| "Write a Terraform module"               | NO    | Route to `terraform-guide`.        |
| "Our service is down now"                | NO    | Route to `respond-to-incident`.    |

## 3. Execution Workflow

### Step 1: Confirm Target and Preview

- **Action:** Name the account, cluster, workspace, or stack. Obtain a fresh preview: plan, preview, change set, helm diff, or kubectl diff. Note the state lock and who else may be changing it.
- **Input:** Preview output or read only command.
- **Stop Condition:** Treat an unproven environment as production. Do not refresh or modify state.
- **Validation:** Target and preview time are recorded.

### Step 2: Classify Every Change

- **Action:** Group into create, update in place, replace, and delete. Flag stateful resources such as databases, disks, buckets, queues, DNS, and keys.
- **Input:** Preview output.
- **Stop Condition:** If the output is truncated, say so and do not approve.
- **Validation:** Counts match the tool summary.

### Step 3: Check Access and Exposure

- **Action:** Flag wider permissions, new public network access, disabled encryption, removed deletion protection, and changed secrets.
- **Input:** Changed attributes.
- **Stop Condition:** Never print secret values.
- **Validation:** Each flag quotes the attribute.

### Step 4: Check Recovery and Ask

- **Action:** Confirm backups or snapshots exist for flagged stateful resources and can be restored. Ask for approval that names each resource to be destroyed or replaced.
- **Input:** Backup evidence.
- **Stop Condition:** The user runs the apply. A general "go ahead" does not cover unnamed deletes.
- **Validation:** The approval names the resources.

## 4. Output Specification

```markdown
# Plan Review

- **Target:** [environment and preview time]
- **Destroy or replace:** [resource, data at risk, backup]
- **Access and exposure:** [changes]
- **Verdict:** [safe to apply, needs approval, do not apply]
```

## 5. Validation Gate

- [ ] Nothing was applied or modified.
- [ ] Every delete and replace is named.
- [ ] Backup status is stated for stateful resources.
- [ ] Truncated output is not approved.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Reporting only the summary counts.
- **Over-execution threshold:** Blocking additive changes with no data or access impact.
- **Calibration default:** A replacement of stateful data needs a named approval.

## 10. Examples

**Input:** "The plan says 2 to change, 1 to destroy. Fine to apply?"
**Output:** Needs approval. The destroy is the database volume, replaced because of a zone change, and no snapshot is shown.
