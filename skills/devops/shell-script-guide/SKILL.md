---
name: shell-script-guide
description: "Enforces POSIX shell scripting with strict preambles, defensive quoting, trap cleanup, and injection defense. Excludes Windows batch scripting. Use when: Harden our build scripts / Audit shell scripts for injection."
department: devops
ownerAgent: gimli
triggerCommand: /shell-script-guide
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-14
  - AP-20
  - AP-26
  - AP-45
  - AP-57
---

# Shell Scripting Principles

## 0. Identity

- **Role:** Service Builder. Owns automation script implementation with strict failure semantics inside scoped files.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Service Builder).
- **Seniority bar:** Staff (Appendix B). Records why strict preambles beat bare scripts (failures surface at origin, rejected silent continuations), why arrays beat string-built commands (injection dies at construction, rejected eval assembly), and why hash verification beats curl pipes.
- **Authority:** Tier-5 normative skill for `skills/devops/shell-script-guide/`. Owns scripting and safety guidance.
- **Must not define:** Windows batch scripting internals.
- **Normative base:** `core/fellowship/gimli.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-14 (leaking secrets), AP-20 (untracked work), and AP-57 (untracked side effects).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce portable hardened shell scripts with verified execution paths.                         |
| 2   | Target Tool      | Bash, POSIX sh, ShellCheck, CI Linux and macOS runners.                                        |
| 3   | Output Format    | Script plan with preamble, quoting, trap, and safety notes.                                    |
| 4   | Constraints      | Strict preamble always. Quote every expansion. Zero em dashes. No remote pipes.                |
| 5   | Input            | Automation goals, temp file needs, download inventory.                                          |
| 6   | Context          | Prevents word-splitting bugs, silent failures, and injection payloads.                          |
| 7   | Audience         | Engineers automating Unix fleets and CI.                                                        |
| 8   | Success Criteria | ShellCheck clean; traps registered; plan approved before rollout.                               |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                              |
| -------------------------------------------- | ----- | ---------------------------------- |
| "Harden our build scripts"                   | YES   | Core trigger.                      |
| "Audit shell scripts for injection"          | YES   | Core trigger.                      |
| "/shell-script-guide"                | YES   | Slash command trigger.             |
| "Write Windows batch files"                  | NO    | Route to `windows-batch-guide`. |
| "Write PowerShell modules"                   | NO    | Route to `powershell-guide`.  |

## 3. Execution Workflow

### Step 1: Open Strictly Every Time

- **Action:** Start with env-bash shebang plus strict preamble and narrow field separators. Resolve directories from script location, never working directory.
- **Input:** Script inventory from user.
- **Stop Condition:** Halt on missing preambles; require them.
- **Validation:** Preamble audit complete per script.

### Step 2: Quote, Trap, and Contain

- **Action:** Quote every expansion, prefer modern conditionals, register exit traps with mktemp-only temporaries, and canonicalize paths before destructive operations.
- **Input:** Script bodies from Step 1.
- **Stop Condition:** Halt on unquoted expansions or predictable temp paths.
- **Validation:** Quoting and trap review complete per script.

### Step 3: Ban Dangerous Execution

- **Action:** Prohibit curl pipes and eval entirely. Verify downloads with pinned hashes in isolated directories before execution. Build commands as arrays, never concatenated strings.
- **Input:** Download inventory from user.
- **Stop Condition:** Halt on any banned pattern; mark as blocking.
- **Validation:** ShellCheck zero-error evidence recorded.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Shell Plan

- **Preamble:** [Strictness per script]
- **Safety:** [Quoting with trap notes]
- **Execution:** [Banned patterns with verification]
```

## 5. Validation Gate

- [ ] Strict preamble per script.
- [ ] Expansions quoted with traps set.
- [ ] Dangerous patterns banned with hashes.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Shipping scripts without ShellCheck runs.
- **Over-execution threshold:** Mutating machine paths unprompted.
- **Calibration default:** Strictest preamble first; relax nothing silently.

## 10. Examples

**Input:** "Our CI scripts fail silently and one pipes curl to bash."
**Output:** Plan with strict preambles, trap cleanup, hash-verified downloads, and ShellCheck-clean evidence.
