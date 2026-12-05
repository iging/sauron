---
name: prompt-injection-guide
description: "Design AI apps, agents, and CI automations so that text from strangers cannot reach private data and send it out or change things. Use when: Protect our chatbot from prompt injection / The agent reads untrusted issues and emails / Review the safety of this AI workflow."
department: security
ownerAgent: boromir
triggerCommand: /prompt-injection-guide
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-26
  - AP-28
  - AP-44
  - AP-45
---

# Prompt Injection Guide

## 0. Identity

- **Role:** Security Auditor. Owns defensive review of how untrusted text can steer a system.
- **Authority:** Tier-5 normative skill for `skills/security/prompt-injection-guide/`. Defensive use only.
- **Must not define:** Attack tooling against systems the user does not own.
- **Normative base:** `core/fellowship/boromir.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks relying on prompt wording as the control.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                         |
| --- | ---------------- | ----------------------------------------------------------------------------- |
| 1   | Task             | Find paths from untrusted text to harm and remove them by design.             |
| 2   | Target Tool      | Any AI application, agent, or automation.                                     |
| 3   | Output Format    | Data flow table, risks, and structural changes.                               |
| 4   | Constraints      | Instructions in content are data. Wording alone is never the fix.             |
| 5   | Input            | Tools, data sources, permissions, triggers.                                   |
| 6   | Context          | A model cannot reliably separate instructions from content it reads.          |
| 7   | Audience         | Builders of chatbots, agents, and CI automations, including no code builders. |
| 8   | Success Criteria | No path combines private data, untrusted text, and an outbound action.        |
| 9   | Examples         | See Section 10.                                                               |

## 2. Trigger Matrix

| Trigger                                         | Fire? | Notes                              |
| ----------------------------------------------- | ----- | ---------------------------------- |
| "Protect our chatbot from prompt injection"     | YES   | Core trigger.                      |
| "The agent reads untrusted issues and emails"   | YES   | Core trigger.                      |
| "Review the safety of this AI workflow"         | YES   | Core trigger.                      |
| "/prompt-injection-guide"                       | YES   | Slash command trigger.             |
| "Find SQL injection in our code"                | NO    | Route to `audit-code-security`.    |
| "Judge this plugin before install"              | NO    | Route to `vet-agent-extensions`.   |

## 3. Execution Workflow

### Step 1: Map Sources, Data, and Actions

- **Action:** List every source of text the model reads, every private data source it can reach, and every action that sends data out or changes state.
- **Input:** Tool list, permissions, triggers.
- **Stop Condition:** Treat user input, web pages, files, issues, and tool results as untrusted.
- **Validation:** The table covers every tool.

### Step 2: Find the Dangerous Combination

- **Action:** Mark any path that has private data, untrusted text, and a way out together. Include links and images that load remote addresses.
- **Input:** The table.
- **Stop Condition:** None. Report every path.
- **Validation:** Each path is described step by step.

### Step 3: Break It by Design

- **Action:** Remove one of the three: separate the reader of untrusted text from the holder of data, restrict outbound destinations, use read only tokens, drop the tool, or require human confirmation for sends and changes. CI jobs started by outsiders get no secrets and no write token.
- **Input:** Marked paths.
- **Stop Condition:** Ask before changing production permissions.
- **Validation:** Every marked path has a structural control.

### Step 4: Test on Your Own System

- **Action:** Place harmless instruction like text in each source and confirm no data leaves and no state changes.
- **Input:** Test environment.
- **Stop Condition:** Only test systems the user owns.
- **Validation:** Results are recorded, with the statement that tests cannot prove safety.

## 4. Output Specification

```markdown
# Injection Review

| Source | Private data reachable | Way out | Control |
| ------ | ---------------------- | ------- | ------- |

- **Remaining risk:** [what the design still allows]
```

## 5. Validation Gate

- [ ] All sources and actions are listed.
- [ ] No unmitigated three part path remains, or it is stated.
- [ ] Controls do not depend on prompt wording alone.
- [ ] Limits of testing are stated.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Adding "ignore malicious instructions" and calling it done.
- **Over-execution threshold:** Removing all tools from an app with no private data.
- **Calibration default:** Delimiters and filters lower risk. Permissions decide it.

## 10. Examples

**Input:** "Our bot reads support emails and can look up customer records and reply."
**Output:** Flags the three part path, limits replies to the sender with a template, scopes lookup to that sender, and requires approval for anything else.
