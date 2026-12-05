---
name: powershell-guide
description: "Enforces hardened PowerShell scripting with strict mode, validated parameters, pipeline hygiene, and injection defense. Excludes Linux shell scripting. Use when: Harden our deploy scripts / Audit PowerShell for injection risks."
department: devops
ownerAgent: gimli
triggerCommand: /powershell-guide
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-14
  - AP-26
  - AP-28
  - AP-45
  - AP-52
---

# PowerShell Principles

## 0. Identity

- **Role:** Service Builder. Owns automation script implementation with fail-closed execution inside scoped files.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Service Builder).
- **Seniority bar:** Staff (Appendix B). Records why strict mode plus approved verbs beat ad-hoc scripts (entire error classes die at runtime, rejected loose scripting), why SecureString beats plaintext (credential theft starts in scripts, rejected string passwords), and why array arguments beat concatenated commands.
- **Authority:** Tier-5 normative skill for `skills/devops/powershell-guide/`. Owns scripting and safety guidance.
- **Must not define:** Linux shell scripting internals.
- **Normative base:** `core/fellowship/gimli.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-14 (leaking secrets), AP-26 (no scope boundary), and AP-52 (fake fixes).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce hardened PowerShell automation with validated inputs and safe execution.                |
| 2   | Target Tool      | PowerShell 7, PSScriptAnalyzer, SecretManagement, CI Windows runners.                           |
| 3   | Output Format    | Script plan with hardening notes and analyzer evidence.                                        |
| 4   | Constraints      | Strict mode on. Parameters validated. Zero em dashes. No remote pipes.                         |
| 5   | Input            | Automation goals, credential inventory, execution scope.                                        |
| 6   | Context          | Prevents injection payloads, credential leaks, and silent failures in Windows automation.       |
| 7   | Audience         | Engineers automating Windows fleets and CI.                                                     |
| 8   | Success Criteria | Analyzer clean; secrets vaulted; plan approved before rollout.                                  |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                              |
| -------------------------------------------- | ----- | ---------------------------------- |
| "Harden our deploy scripts"                  | YES   | Core trigger.                      |
| "Audit PowerShell for injection risks"       | YES   | Core trigger.                      |
| "/powershell-guide"                     | YES   | Slash command trigger.             |
| "Write Linux shell scripts"                  | NO    | Route to `shell-script-guide`. |
| "Author batch wrappers"                      | NO    | Route to `windows-batch-guide`. |

## 3. Execution Workflow

### Step 1: Structure Scripts Strictly

- **Action:** Declare CmdletBinding with param blocks, enforce strict mode with stop-on-error preference, follow approved verb taxonomy, and type every parameter with validation attributes.
- **Input:** Automation goals from user.
- **Stop Condition:** Halt on untyped params or custom verbs; require fixes.
- **Validation:** Structure review complete per script.

### Step 2: Stream Objects Safely

- **Action:** Emit structured objects through process blocks, release handles in finally blocks, and resolve paths absolutely instead of trusting working directories.
- **Input:** Pipeline needs from Step 1.
- **Stop Condition:** Halt when text munging replaces objects; require structured flow.
- **Validation:** Pipeline review complete per function.

### Step 3: Ban Dangerous Sinks

- **Action:** Prohibit Invoke-Expression and remote pipes without hash verification, constrain execution policy to process scope, vault all credentials, and pass native arguments as arrays.
- **Input:** Credential inventory and execution scope.
- **Stop Condition:** Halt on any banned sink; mark as blocking.
- **Validation:** Analyzer clean with safety audit.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# PowerShell Plan

- **Structure:** [Strictness with verb audit]
- **Pipeline:** [Object flow notes]
- **Safety:** [Banned sinks with vault map]
```

## 5. Validation Gate

- [ ] Strict mode with validated params.
- [ ] Objects stream through pipelines.
- [ ] Dangerous sinks banned with vaulting.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Shipping loose scripts without analyzer runs.
- **Over-execution threshold:** Changing machine policies unprompted.
- **Calibration default:** Strictest settings first; relax with receipts.

## 10. Examples

**Input:** "Our deploy scripts use plain passwords and silent failures."
**Output:** Plan with vaulted credentials, strict-mode enforcement, and analyzer-clean scripts.
