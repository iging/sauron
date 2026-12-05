---
name: browser-security-guide
description: "Client-side security rules covering DOM XSS sinks, strict CSP, Trusted Types, postMessage validation, third-party supply chain, and token storage. Excludes backend auth design. Use when: Audit our frontend for XSS / Lock down our CSP and third parties."
department: frontend
ownerAgent: boromir
triggerCommand: /browser-security-guide
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-26
  - AP-28
  - AP-45
---

# Frontend Security

## 0. Identity

- **Role:** Security Auditor. Owns client-side threat posture with layered, verifiable controls.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Security Auditor).
- **Seniority bar:** Staff (Appendix B). Records why layered defense beats single controls (one layer fails, others catch; rejected CSP-only hope), why strict CSP beats allowlists (nonces over wildcards, rejected unsafe-inline shortcuts), and why httpOnly cookies beat localStorage tokens (theft surface vanishes, rejected convenience storage).
- **Authority:** Tier-5 normative skill for `skills/frontend/browser-security-guide/`. Owns client threat guidance; backend half lives with `audit-code-security`.
- **Must not define:** Backend authentication design or server session architecture.
- **Normative base:** `core/fellowship/boromir.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-4 (over-permissive execution), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                   |
| --- | ---------------- | --------------------------------------------------------------------------------------- |
| 1   | Task             | Produce layered client defenses with auditable sink, policy, and supply-chain controls. |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.        |
| 3   | Output Format    | Threat plan with sink audit, policy, supply chain, and token notes.                     |
| 4   | Constraints      | Defense in depth always. Sinks enumerated. Zero em dashes. Tokens never in storage.     |
| 5   | Input            | Entry points, third-party inventory, auth flows, upload surfaces.                       |
| 6   | Context          | Prevents DOM XSS, supply-chain takeovers, and token theft on the client.                |
| 7   | Audience         | Frontend engineers owning client-side security.                                         |
| 8   | Success Criteria | Sinks controlled; policy strict; plan approved before shipping.                         |
| 9   | Examples         | See Section 10.                                                                         |

## 2. Trigger Matrix

| Trigger                               | Fire? | Notes                          |
| ------------------------------------- | ----- | ------------------------------ |
| "Audit our frontend for XSS"          | YES   | Core trigger.                  |
| "Lock down our CSP and third parties" | YES   | Core trigger.                  |
| "/browser-security-guide"                  | YES   | Slash command trigger.         |
| "Design our backend auth"             | NO    | Out of scope; backend owns it. |
| "Pentest our infrastructure"          | NO    | Route to `plan-penetration-test`.    |

## 3. Execution Workflow

### Step 1: Enumerate Sinks and Sources

- **Action:** List DOM sinks with reaching sources (URL params, storage, messages, API data). Flag framework escape hatches for sanitizer-wrapped review.
- **Input:** Entry points from user.
- **Stop Condition:** Halt when sink inventory stays partial; require enumeration.
- **Validation:** Sink map reviewed with source tracing.

### Step 2: Enforce Policy Layers

- **Action:** Deliver strict header CSP with nonces and strict-dynamic, add Trusted Types enforcement with named policies, and validate postMessage origins plus shapes on both directions.
- **Input:** Hosting capabilities from user.
- **Stop Condition:** Halt on unsafe-inline shortcuts; require nonces.
- **Validation:** Policy review complete with header proof.

### Step 3: Control Supply Chain and Tokens

- **Action:** Minimize third-party scripts with SRI pins and self-hosting, isolate uploads on separate origins, store tokens in httpOnly cookies, and wire CI lint plus violation monitoring.
- **Input:** Third-party inventory and auth flows.
- **Stop Condition:** Halt on localStorage tokens or unpinned CDN scripts.
- **Validation:** Supply audit complete with token review.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Threat Plan

- **Sinks:** [Enumerated map]
- **Policy:** [CSP with Trusted Types]
- **Supply:** [Third-party controls]
- **Tokens:** [Storage decisions]
```

## 5. Validation Gate

- [ ] Sinks enumerated with sources.
- [ ] Policy strict without shortcuts.
- [ ] Tokens out of storage.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Shipping clients without sink enumeration.
- **Over-execution threshold:** Redesigning backend auth unprompted.
- **Calibration default:** Layer everything; trust no single control.

## 10. Examples

**Input:** "Our marketing site loads 14 third-party scripts with no CSP."
**Output:** Threat plan with enumerated sinks, strict nonce CSP, SRI-pinned vendors, and httpOnly token migration.
