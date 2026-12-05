---
name: capture-agent-corrections
description: "Turn a correction you keep repeating into one narrow rule stored where the agent will actually see it. Use when: Stop making this mistake / I told you this last time / Remember how we do this."
department: prompting
ownerAgent: gandalf
triggerCommand: /capture-agent-corrections
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-45
---

# Capture Agent Corrections

## 0. Identity

- **Role:** Context Steward. Owns where lasting guidance lives and how much of it loads.
- **Authority:** Tier-5 normative skill for `skills/prompting/capture-agent-corrections/`.
- **Must not define:** A full instruction file from the codebase (`generate-agent-config`) or session handoffs (`write-handoff-notes`).
- **Normative base:** `core/fellowship/gandalf.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks silent rule writing and rules without a reason.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                             |
| --- | ---------------- | --------------------------------------------------------------------------------- |
| 1   | Task             | Record one correction so it does not need repeating.                              |
| 2   | Target Tool      | Any agent runtime. Most useful where the tool has no built-in memory.             |
| 3   | Output Format    | One proposed rule with its location, shown before writing.                        |
| 4   | Constraints      | One rule per correction. State the reason. Never record secrets or personal data. |
| 5   | Input            | The mistake, the wanted behavior, and existing instruction files.                 |
| 6   | Context          | Corrections given in chat disappear with the session.                             |
| 7   | Audience         | Anyone who works with an agent over more than one session.                        |
| 8   | Success Criteria | The rule is specific, placed correctly, and approved.                             |
| 9   | Examples         | See Section 10.                                                                   |

## 2. Trigger Matrix

| Trigger                                  | Fire? | Notes                                 |
| ---------------------------------------- | ----- | ------------------------------------- |
| "The agent keeps forgetting a preference or habit between sessions" | YES | Core trigger. |
| "Make this correction a permanent rule so I do not repeat it" | YES | Core trigger. |
| "Stop making this mistake"               | YES   | Core trigger.                         |
| "I told you this last time"              | YES   | Core trigger.                         |
| "Remember how we do this"                | YES   | Core trigger.                         |
| "/capture-agent-corrections"             | YES   | Slash command trigger.                |
| "Generate our AGENTS.md"                 | NO    | Route to `generate-agent-config`.     |
| "Summarize this chat for later"          | NO    | Route to `write-handoff-notes`.       |

## 3. Execution Workflow

### Step 1: State the Correction

- **Action:** Restate what went wrong, what should happen, and when it applies, in one sentence each.
- **Input:** The conversation.
- **Stop Condition:** Ask when the scope is unclear, such as one file or every file.
- **Validation:** The user agrees with the restatement.

### Step 2: Choose the Place

- **Action:** Pick the smallest scope that works. A formatter or linter rule when a tool can enforce it. A hook or CI check when it must never fail. A path rule for one area. A skill for a multi step procedure. The project instruction file for a rule every task needs. A personal file for a personal preference.
- **Input:** Existing tools and instruction files.
- **Stop Condition:** Do not add to an always loaded file when a narrower place works.
- **Validation:** The choice has a one line reason.

### Step 3: Check for Conflicts

- **Action:** Search existing rules for duplicates or opposites. Prefer editing the old rule to adding a second one.
- **Input:** Instruction files and rule folders.
- **Stop Condition:** Ask which rule wins when they conflict.
- **Validation:** No duplicate remains.

### Step 4: Propose, Then Write

- **Action:** Show the exact lines and file. Write after approval, keeping everything the user already wrote.
- **Input:** Approved wording.
- **Stop Condition:** Never write instruction files silently.
- **Validation:** The diff shows only the approved lines.

## 4. Output Specification

```markdown
# Captured Correction

- **Rule:** [what to do and when]
- **Reason:** [why]
- **Location:** [file or tool and why there]
- **Replaces:** [older rule or none]
```

## 5. Validation Gate

- [ ] The rule is checkable, not a vague wish.
- [ ] The reason is recorded.
- [ ] Narrowest suitable location chosen.
- [ ] Written only after approval.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Saying "noted" without saving anything.
- **Over-execution threshold:** Saving every one off preference as a permanent rule.
- **Calibration default:** Save it on the second occurrence, or when the user asks.

## 10. Examples

**Input:** "Again, we use named exports. Please remember."
**Output:** Proposes a lint rule for named exports, because a tool can enforce it, with a one line note in the instruction file only if the project has no linter.
