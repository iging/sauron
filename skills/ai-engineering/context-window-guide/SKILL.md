---
name: context-window-guide
description: "Selects, budgets, compacts, and routes context into agent windows so long runs stay grounded without token bloat. Excludes prompt wording style. Use when: Our agent loses requirements on long runs / Design context budget and compaction policy."
department: ai-engineering
ownerAgent: gandalf
triggerCommand: /context-window-guide
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-16
  - AP-18
  - AP-26
  - AP-28
  - AP-31
  - AP-45
---

# Context Engineering

## 0. Identity

- **Role:** Context Steward. Owns window budgets, source maps, and compaction policy for long runs.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Context Steward).
- **Seniority bar:** Staff (Appendix B). Records why map-first loading beats dumps (attention preserved for the task, rejected thousand-page manuals), and why missing context gets fixed in tooling rather than prompts.
- **Authority:** Tier-5 normative skill for `skills/ai-engineering/context-window-guide/`. Owns context selection, budget, and compaction policy.
- **Must not define:** Prompt wording or tone (see `prompt-engineering`); vector index builds.
- **Normative base:** `core/fellowship/gandalf.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and 2026 context engineering practice.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-16 (context dump), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                               |
| --- | ---------------- | --------------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce a context policy with selection rules, token budget, compaction triggers, and memory tiers. |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                    |
| 3   | Output Format    | Context policy with budget table, source priority, compaction rules, and map file.                  |
| 4   | Constraints      | Map first, never dump. Budget enforced per turn. Zero em dashes. No full-file pasting by default.   |
| 5   | Input            | Task type, repository map, memory stores, retrieval engines, token limits.                          |
| 6   | Context          | Prevents window bloat that burns budget and degrades agent attention on long runs.                  |
| 7   | Audience         | AI engineers and agent operators running long autonomous sessions.                                  |
| 8   | Success Criteria | Policy caps tokens per turn; compaction triggers fire; map resolves before deep reads.              |
| 9   | Examples         | See Section 10.                                                                                     |

## 2. Trigger Matrix

| Trigger                                       | Fire? | Notes                            |
| --------------------------------------------- | ----- | -------------------------------- |
| "Our agent loses requirements on long runs"   | YES   | Core trigger.                    |
| "Design context budget and compaction policy" | YES   | Core trigger.                    |
| "/context-engineering"                        | YES   | Slash command trigger.           |
| "Rewrite this prompt to sound better"         | NO    | Route to `prompt-engineering`.   |
| "Build our vector index from scratch"         | NO    | Route to `connect-data-with-llamaindex`. |

## 3. Execution Workflow

### Step 1: Write the Map

- **Action:** Produce a short map file pointing to sources of truth (structured docs directory, architecture maps, versioned plans) instead of pasting full files.
- **Input:** Repository structure and key specification paths.
- **Stop Condition:** Halt and ask when source-of-truth paths stay unidentified.
- **Validation:** Map fits on one screen and resolves every deep reference.

### Step 2: Set Source Priority and Budget

- **Action:** Rank context sources by task type and assign token caps per turn capped at 70 percent of window, reserving headroom for tool outputs and reasoning. Load only the skill each step needs.
- **Input:** Task type and model window limits.
- **Stop Condition:** Halt when budget exceeds 70 percent of window; require cuts.
- **Validation:** Budget table totals within window with headroom recorded.

### Step 3: Define Compaction and Memory Tiers

- **Action:** Set checkpoint triggers with summary format, decision-log retention, golden-principles persistence, and hot versus cold memory tiers with retrieval hooks. Schedule background garbage-collection scans.
- **Input:** Session length expectations and memory stores.
- **Stop Condition:** Halt when compaction drops decision history; require decision log retention.
- **Validation:** Compaction rules preserve decisions, open tasks, and verification status.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Context Policy

- **Map:** [Source-of-truth pointer file]
- **Budget:** [Per-turn caps per source with headroom]
- **Compaction:** [Triggers, summary format, decision retention]
- **Memory:** [Hot and cold tiers with retrieval hooks]
```

## 5. Validation Gate

- [ ] Map resolves before deep reads.
- [ ] Budget totals within window with headroom.
- [ ] Compaction preserves decision history.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Pasting full files into context without a map or budget.
- **Over-execution threshold:** Rewriting runtime configs or memory stores unprompted.
- **Calibration default:** Load the smallest sufficient context; expand only on evidence of need.

## 10. Examples

**Input:** "Our coding agent forgets the plan after 40 tool calls."
**Output:** Context policy with map file, per-turn budget, checkpoint summaries every 10 steps, and retained decision log.
