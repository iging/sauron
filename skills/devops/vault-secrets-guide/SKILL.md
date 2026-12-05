---
name: vault-secrets-guide
description: "Operates Vault with dynamic secrets, rotation schedules, least-privilege policies, and audited break-glass paths. Excludes application business logic. Use when: Move our secrets to Vault / Rotate stale credentials everywhere."
department: devops
ownerAgent: boromir
triggerCommand: /vault-secrets-guide
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-26
  - AP-28
  - AP-44
  - AP-45
---

# Vault Secrets Management

## 0. Identity

- **Role:** Security Auditor. Owns secret lifecycle posture with audited issuance and rotation.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Security Auditor).
- **Seniority bar:** Staff (Appendix B). Records why dynamic secrets beat long-lived ones (theft windows shrink to TTLs, rejected static credential sprawl), why rotation beats manual changes (exposure closes on schedule, rejected hope-based hygiene), and why break-glass paths stay audited instead of absent.
- **Authority:** Tier-5 normative skill for `skills/devops/vault-secrets-guide/`. Owns secrets lifecycle guidance.
- **Must not define:** Application business logic; identity provider administration.
- **Normative base:** `core/fellowship/boromir.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-4 (over-permissive access), AP-26 (no scope boundary), and AP-44 (leaked secrets).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce secret lifecycles with dynamic issuance, rotation, and least-privilege access.         |
| 2   | Target Tool      | HashiCorp Vault, External Secrets Operator, cloud secret managers.                             |
| 3   | Output Format    | Secrets plan with engines, policies, rotation, and audit notes.                                |
| 4   | Constraints      | Least privilege per path. Rotation scheduled. Zero em dashes. No long-lived static secrets.    |
| 5   | Input            | Secret inventory, consumer map, compliance needs, break-glass contacts.                         |
| 6   | Context          | Prevents credential sprawl, stale secrets, and unaudited emergency access.                      |
| 7   | Audience         | Security and platform engineers owning secret estates.                                          |
| 8   | Success Criteria | Secrets dynamic or rotated; access minimal; plan approved.                                      |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                              |
| -------------------------------------------- | ----- | ---------------------------------- |
| "Move our secrets to Vault"                  | YES   | Core trigger.                      |
| "Rotate stale credentials everywhere"        | YES   | Core trigger.                      |
| "/vault-secrets-guide"                  | YES   | Slash command trigger.             |
| "Run our identity provider"                  | NO    | Out of scope for this skill.       |
| "Write application business logic"           | NO    | Out of scope for this skill.       |

## 3. Execution Workflow

### Step 1: Inventory Secrets and Consumers

- **Action:** List every secret with consumers, lifetimes, and blast radius. Classify static versus dynamic candidates.
- **Input:** Secret inventory from user.
- **Stop Condition:** Halt when unknown consumers exist; require mapping.
- **Validation:** Inventory complete with lifetime per secret.

### Step 2: Issue Dynamic First, Rotate the Rest

- **Action:** Prefer dynamic short-lived issuance per consumer. Schedule rotation for remaining static secrets with blue-green credential swaps.
- **Input:** Inventory from Step 1.
- **Stop Condition:** Halt on long-lived shared credentials without rotation dates.
- **Validation:** Issuance map reviewed with TTLs.

### Step 3: Constrain Access and Break Glass

- **Action:** Scope policies to least-privilege paths, audit every read, and define break-glass flow with approvers plus automatic expiry.
- **Input:** Compliance needs and contacts.
- **Stop Condition:** Halt when break-glass lacks approvers or expiry.
- **Validation:** Policy review complete with audit evidence.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Secrets Plan

- **Inventory:** [Secrets with lifetimes]
- **Issuance:** [Dynamic map with TTLs]
- **Access:** [Policies with break-glass]
```

## 5. Validation Gate

- [ ] Inventory complete with lifetimes.
- [ ] Dynamic preferred with rotation dated.
- [ ] Access least-privilege with audit.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Migrating secrets without inventory.
- **Over-execution threshold:** Rotating production credentials unprompted.
- **Calibration default:** Shortest lifetimes the system tolerates.

## 10. Examples

**Input:** "Our AWS keys are three years old and shared across teams."
**Output:** Secrets plan with dynamic issuance per service, dated rotation, and audited break-glass flow.
