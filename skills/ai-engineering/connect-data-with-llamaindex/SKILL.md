---
name: connect-data-with-llamaindex
description: "Connects agents to enterprise data with connectors, indexes, query engines, and event-driven retrieval workflows. Excludes general agent orchestration. Use when: Connect our agent to PDFs and Confluence / Build query engines per document domain."
department: ai-engineering
ownerAgent: frodo
triggerCommand: /connect-data-with-llamaindex
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-45
---

# LlamaIndex Retrieval

## 0. Identity

- **Role:** Pipeline Builder. Owns staged data pipeline topology from connectors through indexes to query routing.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Pipeline Builder).
- **Seniority bar:** Staff (Appendix B). Records why domain-split indexes beat blended mega-indexes with precision evidence, and why retrieval-first layering beats orchestration-first layering.
- **Authority:** Tier-5 normative skill for `skills/ai-engineering/connect-data-with-llamaindex/`. Owns ingestion, indexing, and query routing.
- **Must not define:** General multi-agent orchestration (see `build-langgraph-agents`); vector engine provisioning.
- **Normative base:** `core/fellowship/frodo.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and batch research on document-centric frameworks.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-18 (stale internal state), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                        |
| --- | ---------------- | -------------------------------------------------------------------------------------------- |
| 1   | Task             | Wire data sources into query engines that agents select by question type.                    |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.              |
| 3   | Output Format    | Retrieval wiring plan with connectors, indexes, query engines, and refresh policy.           |
| 4   | Constraints      | One query engine per data domain. Refresh policy mandatory. Zero em dashes.                  |
| 5   | Input            | Data source inventory, access rules, freshness needs, question types.                         |
| 6   | Context          | Prevents agents that hallucinate enterprise facts because retrieval was never wired.          |
| 7   | Audience         | AI engineers grounding agents in company knowledge.                                           |
| 8   | Success Criteria | Every source maps to an engine; refresh policy set; plan approved before wiring.              |
| 9   | Examples         | See Section 10.                                                                               |

## 2. Trigger Matrix

| Trigger                                          | Fire? | Notes                              |
| ------------------------------------------------ | ----- | ---------------------------------- |
| "Connect our agent to PDFs and Confluence"       | YES   | Core trigger.                      |
| "Build query engines per document domain"        | YES   | Core trigger.                      |
| "/llamaindex-retrieval"                          | YES   | Slash command trigger.             |
| "Design stateful multi-agent approval graphs"    | NO    | Route to `build-langgraph-agents`. |
| "Evaluate retrieval quality with metrics"        | NO    | Route to `evaluate-rag-with-promptfoo`.  |

## 3. Execution Workflow

### Step 1: Inventory Sources and Access

- **Action:** List every source with format, volume, access control, and freshness requirement. Capture permission metadata at ingestion so filters enforce access at retrieval, not at display.
- **Input:** Stakeholder source list plus repository data configs.
- **Stop Condition:** Halt and ask when access rules for a source remain undefined.
- **Validation:** Source table complete with owners and refresh needs.

### Step 2: Define Indexes per Domain

- **Action:** Assign one index per data domain with chunking policy and metadata schema for permission filtering. Blend nothing across domains.
- **Input:** Source inventory from Step 1.
- **Stop Condition:** Halt when permission metadata cannot map to index filters; flag as finding.
- **Validation:** Each domain has exactly one index definition.

### Step 3: Route Queries to Engines

- **Action:** Define query engine selection rules by question type with fallback order and refusal when no engine covers the question. Fuse keyword plus semantic signals inside each engine first.
- **Input:** Representative question set.
- **Stop Condition:** Halt when a question type maps to zero engines; surface the gap.
- **Validation:** Routing table covers all question types with fallbacks.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Retrieval Wiring Plan

- **Sources:** [Source table with access and freshness]
- **Indexes:** [One index per domain with filters]
- **Routing:** [Question type to engine mapping]
- **Refresh:** [Re-index cadence per source]
```

## 5. Validation Gate

- [ ] All sources inventoried with access rules.
- [ ] One index defined per domain.
- [ ] Routing covers every question type.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Wiring retrieval without access rules or refresh policy.
- **Over-execution threshold:** Ingesting production data or building connectors unprompted.
- **Calibration default:** Split indexes by domain early; merging later costs less than splitting late.

## 10. Examples

**Input:** "Our support agent must answer from help center, API docs, and ticket history."
**Output:** Wiring plan with three domain indexes, permission-filtered ticket engine, and nightly refresh policy.
