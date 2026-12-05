---
name: argocd-guide
description: "Implements GitOps delivery with ArgoCD applications, sync policies, and progressive rollouts. Excludes cluster provisioning. Use when: Move our delivery to ArgoCD GitOps / Fix out-of-sync apps and failed promotions."
department: devops
ownerAgent: gimli
triggerCommand: /argocd-guide
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-26
  - AP-28
  - AP-45
---

# ArgoCD GitOps

## 0. Identity

- **Role:** Release Engineer. Owns delivery versioning and promotion paths with automated rollback.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Release Engineer).
- **Seniority bar:** Staff (Appendix B). Records why app-of-apps beats click-ops (every change is a reviewed commit, rejected kubectl exceptions), why gated prune beats blind prune (stateful data survives refactors, rejected global auto-delete), and why progressive delivery precedes auto-sync on user services.
- **Authority:** Tier-5 normative skill for `skills/devops/argocd-guide/`. Owns application manifests and sync policy.
- **Must not define:** Cluster provisioning; application code changes.
- **Normative base:** `core/fellowship/gimli.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and GitOps delivery practice.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-4 (over-permissive sync), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce ArgoCD application sets with sync policy, health gates, and rollback paths.            |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | GitOps blueprint with app manifests, sync waves, and promotion runbook.                        |
| 4   | Constraints      | Automated sync only with health gates. Manual kubectl edits forbidden. Zero em dashes.         |
| 5   | Input            | Repo layout, environment promotion order, health checks, rollback budget.                       |
| 6   | Context          | Prevents click-ops drift where clusters diverge from git truth.                                 |
| 7   | Audience         | Platform engineers running GitOps delivery.                                                     |
| 8   | Success Criteria | Apps sync green from git; promotions gated; blueprint approved before wiring.                   |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                              |
| -------------------------------------------- | ----- | ---------------------------------- |
| "Move our delivery to ArgoCD GitOps"         | YES   | Core trigger.                      |
| "Fix out-of-sync apps and failed promotions" | YES   | Core trigger.                      |
| "/argocd-guide"                             | YES   | Slash command trigger.             |
| "Provision a new Kubernetes cluster"         | NO    | Out of scope; infra runbook needed.|
| "Package our Helm chart"                     | NO    | Route to `helm-guide`.            |

## 3. Execution Workflow

### Step 1: Map Repos and Promotion Order

- **Action:** Define app-of-apps roots, per-environment overlays, and promotion sequence with approvers. Separate deploy repos from application code repos.
- **Input:** Repo layout and environment list.
- **Stop Condition:** Halt and ask when promotion approvers stay unnamed.
- **Validation:** Promotion order recorded with gates.

### Step 2: Configure Sync and Health

- **Action:** Set automated sync with prune and self-heal flags, sync waves for ordering, PreSync migration hooks, and health checks blocking bad rollouts. Gate prune on stateful resources.
- **Input:** Workload dependencies from Step 1.
- **Stop Condition:** Halt when auto-sync lacks health gates; require gates.
- **Validation:** Sync policy reviewed per application.

### Step 3: Define Rollback and Drift Response

- **Action:** Specify git-revert rollback as default, sync-window freezes, notification routing, and progressive delivery via Rollouts with metric abort gates. Scope generator preserve policies until proven.
- **Input:** Incident requirements and on-call roster.
- **Stop Condition:** Halt when rollback ownership stays unclear; require an owner.
- **Validation:** Runbook covers revert, freeze, and notify paths.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# GitOps Blueprint

- **Apps:** [Application manifests with waves]
- **Sync:** [Policy with prune and self-heal flags]
- **Promotion:** [Order with approvers]
- **Rollback:** [Revert and freeze runbook]
```

## 5. Validation Gate

- [ ] Promotion order recorded with approvers.
- [ ] Auto-sync gated by health checks.
- [ ] Rollback defaults to git revert with owner.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Enabling auto-sync without health gates.
- **Over-execution threshold:** Syncing applications to live clusters unprompted.
- **Calibration default:** Start manual, automate after three clean promotions.

## 10. Examples

**Input:** "Developers kubectl-apply hotfixes and git no longer matches prod."
**Output:** Blueprint with app-of-apps roots, gated auto-sync, and revert-first rollback runbook.
