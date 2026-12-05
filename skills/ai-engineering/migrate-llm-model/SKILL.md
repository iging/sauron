---
name: migrate-llm-model
description: "Move an application to a different language model with a baseline, a comparison, a staged rollout, and a way back. Use when: Our model is being retired / Upgrade to a newer model / Switch model providers."
department: ai-engineering
ownerAgent: gimli
triggerCommand: /migrate-llm-model
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-6
  - AP-26
  - AP-28
  - AP-45
---

# Migrate LLM Model

## 0. Identity

- **Role:** Release Engineer. Owns the change of model as a versioned release with a rollback path.
- **Authority:** Tier-5 normative skill for `skills/ai-engineering/migrate-llm-model/`.
- **Must not define:** Latency benchmarking alone (`benchmark-model-performance`) or general agent evaluation (`evaluate-agents`).
- **Normative base:** `core/fellowship/gimli.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks swapping a model name in production without a comparison.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                         |
| --- | ---------------- | ----------------------------------------------------------------------------- |
| 1   | Task             | Replace the model without losing behavior users depend on.                    |
| 2   | Target Tool      | Any provider or self hosted model.                                            |
| 3   | Output Format    | Inventory, comparison report, and rollout plan.                               |
| 4   | Constraints      | Read current provider pages. Do not rely on remembered names or parameters.   |
| 5   | Input            | Code that calls models, sample requests, quality bar.                         |
| 6   | Context          | Models are retired, parameters change, and output style and cost shift.       |
| 7   | Audience         | Teams running features on language models.                                    |
| 8   | Success Criteria | Comparison meets the bar and rollback is proven.                              |
| 9   | Examples         | See Section 10.                                                               |

## 2. Trigger Matrix

| Trigger                           | Fire? | Notes                                         |
| --------------------------------- | ----- | --------------------------------------------- |
| "Our model is being retired"      | YES   | Core trigger.                                 |
| "Upgrade to a newer model"        | YES   | Core trigger.                                 |
| "Switch model providers"          | YES   | Core trigger.                                 |
| "/migrate-llm-model"              | YES   | Slash command trigger.                        |
| "Only measure latency and tokens" | NO    | Route to `benchmark-model-performance`.       |
| "Upgrade our npm packages"        | NO    | Route to `upgrade-dependencies`.              |

## 3. Execution Workflow

### Step 1: Inventory Model Use

- **Action:** Find every model identifier, parameter, prompt, tool definition, parser, and cost assumption in code and configuration.
- **Input:** Repository search.
- **Stop Condition:** Ask about calls made outside this repository.
- **Validation:** The inventory lists file and line.

### Step 2: Read the Provider's Pages

- **Action:** Check the current deprecation schedule and migration notes for removed or changed parameters and limits.
- **Input:** Official documentation.
- **Stop Condition:** Do not proceed on memory when the page is unreachable.
- **Validation:** Each change cites a page.

### Step 3: Build a Baseline and Compare

- **Action:** Collect representative requests with expected behavior, run old and new, and compare quality, format, latency, and cost. Revise prompts written for the old model and measure again.
- **Input:** Sample set without personal data.
- **Stop Condition:** Ask before runs that cost money.
- **Validation:** Failures are listed, not averaged away.

### Step 4: Roll Out With a Way Back

- **Action:** Make the model identifier configurable, release to a small share first, watch errors and quality, and keep the old model reachable until the date allows.
- **Input:** Release process.
- **Stop Condition:** Ask before changing production configuration.
- **Validation:** Rollback is exercised once.

## 4. Output Specification

```markdown
# Model Migration

- **Inventory:** [file:line and use]
- **Breaking changes:** [change and source]
- **Comparison:** [quality, format, latency, cost]
- **Rollout and rollback:** [stages and switch]
```

## 5. Validation Gate

- [ ] Every model use is listed.
- [ ] Changes cite current documentation.
- [ ] Comparison run on real shaped requests.
- [ ] Rollback is possible and tried.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Changing the string and running one prompt.
- **Over-execution threshold:** Redesigning the product during a forced migration.
- **Calibration default:** Match behavior first, improve later.

## 10. Examples

**Input:** "We got an email that our model retires next month."
**Output:** Inventory of three call sites, one removed parameter with its source, a comparison on forty requests, and a configurable switch with a staged rollout.
