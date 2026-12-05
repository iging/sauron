---
name: zero-trust-guide
description: "Mutual TLS service communication, SPIFFE/SPIRE identity attestation, and least-privilege token exchange. Use when: Move our mesh to zero trust / Kill static service secrets."
department: security
ownerAgent: boromir
triggerCommand: /zero-trust-guide
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-45
---

# Zero Trust Identity Architecture

## 0. Identity

- **Role:** Security Auditor. Owns identity posture with attested workload verification evidence.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Security Auditor).
- **Seniority bar:** Staff (Appendix B). Records why attested identity beats network location (compromised networks lie, rejected perimeter trust), why short-lived credentials beat static secrets (theft windows shrink to minutes, rejected eternal tokens), and why every packet authenticates.
- **Authority:** Tier-5 normative skill for `skills/security/zero-trust-guide/`. Owns identity architecture guidance.
- **Must not define:** Application UI theme tokens.
- **Normative base:** `core/fellowship/boromir.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`, `rules/security/owasp-defensive-shield.md`, `context/core-domains/security-policies.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-18 (implicit trust), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                     |
| --- | ---------------- | ----------------------------------------------------------------------------------------- |
| 1   | Task             | Architect workload attestation, ephemeral exchange, and mutual TLS across services.       |
| 2   | Target Tool      | SPIFFE / SPIRE, Istio service mesh, HashiCorp Vault, Envoy proxy.                         |
| 3   | Output Format    | SPIFFE ID definitions, attestation policies, Envoy mTLS manifests.                        |
| 4   | Constraints      | Zero implicit trust. Every packet authenticates. Zero em dashes. Short-lived credentials. |
| 5   | Input            | Cluster topology, service mesh specs, IAM policies.                                       |
| 6   | Context          | Prevents lateral movement after breaches and credential replay attacks.                   |
| 7   | Audience         | Infrastructure security engineers and platform architects.                                |
| 8   | Success Criteria | Full mTLS enforcement with sub-hour rotations evidenced.                                  |
| 9   | Examples         | See Section 10.                                                                           |

## 2. Trigger Matrix

| Trigger                       | Fire? | Notes                        |
| ----------------------------- | ----- | ---------------------------- |
| "Move our mesh to zero trust" | YES   | Core trigger.                |
| "Kill static service secrets" | YES   | Core trigger.                |
| "/zero-trust-guide"           | YES   | Slash command trigger.       |
| "Theme our admin UI"          | NO    | Out of scope for this skill. |
| "Write application features"  | NO    | Out of scope for this skill. |

## 3. Execution Workflow

### Step 1: Attest Every Workload

- **Action:** Issue short-lived verifiable identities per workload instance with attestation policies bound to platform facts.
- **Input:** Cluster topology from user.
- **Stop Condition:** Halt on unattested workloads in scope.
- **Validation:** Identity inventory reviewed with lifetimes.

### Step 2: Encrypt Every Hop

- **Action:** Enforce mutual TLS on all inter-service calls with client certificate requirements and mesh-wide policy.
- **Input:** Mesh specs from Step 1.
- **Stop Condition:** Halt on plaintext inter-service paths.
- **Validation:** mTLS coverage evidenced per hop.

### Step 3: Minimize Credential Lifetimes

- **Action:** Replace static secrets with ephemeral scoped tokens, rotate on short schedules, and audit issuance continuously.
- **Input:** IAM policies from user.
- **Stop Condition:** Halt on eternal credentials without rotation.
- **Validation:** Lifetime audit clean with rotation proof.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Identity Plan

- **Attestation:** [Workload inventory]
- **Encryption:** [mTLS coverage]
- **Lifetimes:** [Rotation proof]
```

## 5. Validation Gate

- [ ] Workloads attested per instance.
- [ ] Hops encrypted with mTLS.
- [ ] Credentials short-lived with proof.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Trusting networks without attestation.
- **Over-execution threshold:** Rekeying infrastructure unprompted.
- **Calibration default:** Trust nothing; verify everything.

## 10. Examples

**Input:** "Our east-west traffic is plaintext with static keys."
**Output:** Identity plan with attested workloads, mTLS coverage, and sub-hour rotations.
