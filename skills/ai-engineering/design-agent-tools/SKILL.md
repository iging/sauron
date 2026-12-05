---
name: design-agent-tools
description: "Design and test the tools a model calls, including MCP servers, so it picks the right one, uses it correctly, and recovers from errors. Use when: Build an MCP server / The model calls the wrong tool / Write better tool descriptions."
department: ai-engineering
ownerAgent: aragorn
triggerCommand: /design-agent-tools
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-26
  - AP-28
  - AP-45
---

# Design Agent Tools

## 0. Identity

- **Role:** API Designer. Owns tool contracts as a model reads them.
- **Authority:** Tier-5 normative skill for `skills/ai-engineering/design-agent-tools/`.
- **Must not define:** Output schema enforcement (`structured-output-guide`) or backend business logic.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks vague descriptions and mixed read and write actions in one tool.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                          |
| --- | ---------------- | ------------------------------------------------------------------------------ |
| 1   | Task             | Produce a small, clear tool set and prove a model can use it.                  |
| 2   | Target Tool      | MCP servers and function calling in any provider.                              |
| 3   | Output Format    | Tool contracts, implementation notes, and a task based test.                   |
| 4   | Constraints      | Check protocol field names against the current specification before use.       |
| 5   | Input            | User tasks, the underlying API, permissions.                                   |
| 6   | Context          | A model chooses tools from their text alone.                                   |
| 7   | Audience         | Developers exposing systems to agents.                                         |
| 8   | Success Criteria | Test tasks select the right tool and recover from a bad call.                  |
| 9   | Examples         | See Section 10.                                                                |

## 2. Trigger Matrix

| Trigger                            | Fire? | Notes                                   |
| ---------------------------------- | ----- | --------------------------------------- |
| "Build an MCP server"              | YES   | Core trigger.                           |
| "The model calls the wrong tool"   | YES   | Core trigger.                           |
| "Write better tool descriptions"   | YES   | Core trigger.                           |
| "/design-agent-tools"              | YES   | Slash command trigger.                  |
| "Force JSON output from the model" | NO    | Route to `structured-output-guide`.     |
| "Judge a third party MCP server"   | NO    | Route to `vet-agent-extensions`.        |

## 3. Execution Workflow

### Step 1: Start From Tasks

- **Action:** List what users want done. Shape tools around those tasks, not one per endpoint. Merge calls that always happen together.
- **Input:** Real task examples and the API.
- **Stop Condition:** Ask for tasks when only an endpoint list exists.
- **Validation:** Each tool maps to a task.

### Step 2: Write the Contract

- **Action:** For each tool state what it does, when to use it, when not to, each parameter, what it returns, what it never returns, and its errors. Keep read tools separate from write tools and name the effect of writes.
- **Input:** Task list.
- **Stop Condition:** Do not describe behavior the code does not have.
- **Validation:** A person could choose correctly from the text alone.

### Step 3: Shape Results and Errors

- **Action:** Return only what the next step needs, paginate and cap size, and use readable identifiers. Errors say what was wrong and what to try.
- **Input:** Response payloads.
- **Stop Condition:** Never return secrets or unrequested personal data.
- **Validation:** A large result stays within the cap.

### Step 4: Test With a Model

- **Action:** Run the real tasks, record wrong choices and bad arguments, fix the contract, and run again on held out tasks.
- **Input:** Test tasks.
- **Stop Condition:** Writes run only against test data.
- **Validation:** Results before and after are reported.

## 4. Output Specification

```markdown
# Tool Design

| Tool | Task | Reads or writes | Main error and recovery |
| ---- | ---- | --------------- | ----------------------- |

- **Test results:** [tasks passed and failed]
```

## 5. Validation Gate

- [ ] Tools map to user tasks.
- [ ] Read and write are separate.
- [ ] Results are bounded.
- [ ] Tested with a model, including one bad call.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** One line descriptions copied from endpoint names.
- **Over-execution threshold:** Dozens of tools for a handful of tasks.
- **Calibration default:** Fewer tools with clearer contracts.

## 10. Examples

**Input:** "Expose our order system to the assistant."
**Output:** Two read tools and one confirmed refund tool, each with when not to use it, and a test where a wrong order number returns a recovery hint.
