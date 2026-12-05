---
name: ci-cd-guide
description: "Continuous Integration and Continuous Deployment (CI/CD) standards covering fast-feedback loops, build security, artifact provenance, blue-green deployments, canary rollouts, and automated health-gated rollbacks. Use when: Configuring CI pipeline for linting, testing, and building code / Deploying software releases to staging or production environments / Pipeline failure or post-deployment error rate spike."
department: devops
ownerAgent: gimli
triggerCommand: /ci-cd-guide
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-18
  - AP-26
  - AP-28
  - AP-44
  - AP-45
---

# CI/CD & Progressive Deployment Principles

## 0. Identity

- **Role:** Release Engineer. Owns packaging, versioning, and rollback paths for delivery pipelines.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Release Engineer).
- **Seniority bar:** Staff (Appendix B). Records why immutable artifacts beat rebuild-per-environment (identical digests across stages, rejected recompile drift), why SHA-pinned actions beat mutable tags (supply-chain integrity, rejected latest-tag hope), and why canary gates beat big-bang deploys.
- **Authority:** Tier-5 normative skill for deployment pipelines under `skills/devops/ci-cd-guide/`.
- **Must not define:** Application UI components or database table DDL.
- **Normative base:** `core/fellowship/gimli.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (unbounded pipeline steps), AP-4 (unverified production deployments), and AP-44 (unlocked deployment pipelines).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                         |
| --- | ---------------- | ------------------------------------------------------------------------------------------------------------- |
| 1   | Task             | Architect, configure, and automate continuous integration, deployment pipelines, and release gates.           |
| 2   | Target Tool      | GitHub Actions, GitLab CI, ArgoCD, Tekton, Docker Buildx, Cosign, Sigstore.                                   |
| 3   | Output Format    | Declarative CI/CD pipeline workflows, deployment manifests, and automated health checks.                      |
| 4   | Constraints      | Pipeline execution under 10 minutes. Zero hardcoded secrets. Pin all actions to commit SHAs.                  |
| 5   | Input            | Git commits, pull requests, container specifications, deployment targets, health metrics.                     |
| 6   | Context          | Prevents broken builds reaching production, deployment downtime, security leaks, and manual release friction. |
| 7   | Audience         | DevOps engineers, site reliability engineers, software developers, security teams.                            |
| 8   | Success Criteria | 100 percent of PRs validated by automated CI; zero-downtime releases; automated rollback on health failure.   |
| 9   | Examples         | See Section 10.                                                                                                |

## 2. Trigger Matrix

| Trigger Condition                                                 | Fire? | Action / Route                                                     |
| ----------------------------------------------------------------- | ----- | ------------------------------------------------------------------ |
| Configuring CI pipeline for linting, testing, and building code   | YES   | Implement fast-feedback pipeline with parallelized test jobs.      |
| Deploying software releases to staging or production environments | YES   | Enforce canary or blue-green strategy with automated health gates. |
| Pipeline failure or post-deployment error rate spike              | YES   | Trigger automated rollback to previous verified artifact tag.      |
| Authoring raw container Dockerfiles                               | NO    | Route to `skills/devops/docker-guide/`.                       |

## 3. Execution Workflow

### Step 1: Static Verification and Fast Failure

- **Action:** Execute formatting checks, linter audits, and type verification first in parallel with unit tests. Cache dependency directories deterministically. Keep total CI execution under 10 minutes and halt downstream jobs on static failure.
- **Input:** Pull requests and commit SHAs.
- **Stop Condition:** Halt immediately if static checks fail; do not launch downstream build or test jobs.
- **Validation:** Clean syntax and type check execution within time budget.

### Step 2: Parallel Testing with Pinned Supply Chain

- **Action:** Run unit and integration tests across parallel matrix runners. Pin all third-party actions and base images to immutable commit SHAs or digests. Generate SBOMs and sign artifacts with Cosign.
- **Input:** Verified code from Step 1.
- **Stop Condition:** Halt when any action floats on mutable tags; require pins.
- **Validation:** Test suite green; signed container image pushed to immutable registry.

### Step 3: Immutable Promotion and Progressive Rollout

- **Action:** Build artifacts exactly once per commit SHA and promote identical digests across environments. Deploy via canary or blue-green rings with readiness and liveness probes plus graceful drain. Roll back automatically past 0.5 percent error rates or failed probes.
- **Input:** Signed artifact from Step 2.
- **Stop Condition:** Halt promotion on health breach; roll back without human delay.
- **Validation:** Telemetry confirms zero error regressions before full traffic.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Pipeline Blueprint

- **CI:** [Stages with time budget and pins]
- **Artifacts:** [Build-once digests with signatures]
- **Rollout:** [Canary rings with health gates]
- **Rollback:** [Automatic triggers per signal]
```

## 5. Validation Gate

- [ ] CI pipeline executes to completion in under 10 minutes.
- [ ] All external actions are pinned to immutable 40-character commit SHAs.
- [ ] Artifacts are built once and tagged with commit SHA or semantic version.
- [ ] Zero secrets or private credentials exist in pipeline definition files.
- [ ] Deployment manifests include liveness and readiness probes.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Wiring pipelines without pins, signatures, or time budgets.
- **Over-execution threshold:** Deploying to production environments unprompted.
- **Calibration default:** Gate every promotion; automate rollback before manual heroics.

## 10. Examples

**Input:** "Our deploys rebuild per environment and rollbacks need heroes."
**Output:** Pipeline blueprint with build-once digests, SHA-pinned actions, canary health gates, and automatic rollback triggers.
