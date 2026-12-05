---
name: verify-owasp-asvs
description: "Automated verification against Application Security Verification Standard (ASVS) Level 2 and Level 3 controls. Use when: Verify ASVS Level 2 before release / Close high findings blocking deploy."
department: security
ownerAgent: boromir
triggerCommand: /verify-owasp-asvs
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-45
---

# OWASP ASVS Verification Gate

## 0. Identity

- **Role:** Security Auditor. Owns control verification with level-mapped evidence per release.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Security Auditor).
- **Seniority bar:** Staff (Appendix B). Records why deny-by-default beats allowlists (unlisted access fails closed, rejected permissive defaults), why tenant checks ride every query (isolation proven per statement, rejected trust-the-caller), and why zero high-or-critical gates releases.
- **Authority:** Tier-5 normative skill for `skills/security/verify-owasp-asvs/`. Owns ASVS verification guidance.
- **Must not define:** Application UI layouts or stylistic choices.
- **Normative base:** `core/fellowship/boromir.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`, `rules/security/owasp-defensive-shield.md`, `context/core-domains/security-policies.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-18 (unverified controls), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                         |
| --- | ---------------- | --------------------------------------------------------------------------------------------- |
| 1   | Task             | Audit and enforce OWASP ASVS Level 2 security controls across application architectures.      |
| 2   | Target Tool      | OWASP ASVS v4.0 Checklist, ZAP, Semgrep, Trivy.                                               |
| 3   | Output Format    | Security verification matrices, remediation task tickets, signed audit approvals.             |
| 4   | Constraints      | Zero open High or Critical findings allowed in release builds. Enforce deny-by-default.       |
| 5   | Input            | Authentication flows, session storage specs, cryptographic configurations, API schemas.       |
| 6   | Context          | Prevents authentication bypasses, broken access control, and regulatory non-compliance.       |
| 7   | Audience         | Security champions, lead backend engineers, and compliance officers.                          |
| 8   | Success Criteria | 100% compliance with ASVS Level 2 mandatory controls verified prior to production deployment. |
| 9   | Examples         | See Section 10.                                                                               |

## 2. Trigger Matrix

| Trigger                               | Fire? | Notes                        |
| ------------------------------------- | ----- | ---------------------------- |
| "Verify ASVS Level 2 before release"  | YES   | Core trigger.                |
| "Close high findings blocking deploy" | YES   | Core trigger.                |
| "/verify-owasp-asvs"                  | YES   | Slash command trigger.       |
| "Redesign our UI layouts"             | NO    | Out of scope for this skill. |
| "Pick our styling framework"          | NO    | Out of scope for this skill. |

## 3. Execution Workflow

### Step 1: Map Controls to Surfaces

- **Action:** Assign ASVS chapters (auth, access, data protection, validation) to application surfaces with level targets per surface.
- **Input:** Architecture inventory from user.
- **Stop Condition:** Halt when surfaces lack control mapping.
- **Validation:** Coverage matrix reviewed per chapter.

### Step 2: Verify with Evidence

- **Action:** Run scanners plus manual checks per control, record pass-fail with proof artifacts, and file remediation tickets for failures.
- **Input:** Control map from Step 1.
- **Stop Condition:** Halt on unverified critical controls; mark as blocking.
- **Validation:** Evidence attached per control.

### Step 3: Gate Releases on Zero Highs

- **Action:** Block deploys on open High or Critical findings. Sign approvals only on clean matrices.
- **Input:** Verification results from Step 2.
- **Stop Condition:** Halt releases on open highs without exception owners.
- **Validation:** Gate log reviewed per release.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Verification Matrix

- **Coverage:** [Chapter map]
- **Evidence:** [Pass-fail per control]
- **Gate:** [Release verdict]
```

## 5. Validation Gate

- [ ] Controls mapped per surface.
- [ ] Evidence attached per control.
- [ ] Zero open highs at release.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Releasing without control mapping.
- **Over-execution threshold:** Redesigning UIs unprompted.
- **Calibration default:** Deny by default; prove per control.

## 10. Examples

**Input:** "Release Friday with three open highs and no matrix."
**Output:** Blocked release with control-mapped remediation tickets and signed re-verification.
