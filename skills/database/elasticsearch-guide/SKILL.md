---
name: elasticsearch-guide
description: "Designs Elasticsearch mappings, analyzers, and search queries with relevance tuning discipline. Excludes log pipeline administration. Use when: Design our Elasticsearch index and queries / Fix irrelevant search results and slow facets."
department: database
ownerAgent: gimli
triggerCommand: /elasticsearch-guide
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-42
  - AP-45
---

# Elasticsearch Patterns

## 0. Identity

- **Role:** Retrieval Architect. Owns search index topology and relevance routing with measured recall.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Retrieval Architect).
- **Seniority bar:** Staff (Appendix B). Records why explicit mappings beat dynamic guessing (mapping changes demand reindexing, rejected schema-on-write hope) and why hybrid RRF beats pure BM25 on mixed query sets with recall numbers.
- **Authority:** Tier-5 normative skill for `skills/database/elasticsearch-guide/`. Owns mapping, analyzer, and query guidance.
- **Must not define:** Cluster administration or log shipping pipelines; vector engine selection.
- **Normative base:** `core/fellowship/gimli.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and Elasticsearch relevance practice.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-26 (no scope boundary), AP-28 (no stop condition), and AP-45 (no human review trigger).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce index mappings, analyzers, and queries tuned for relevance and latency.                 |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | Search blueprint with mappings, analyzer chain, query DSL, and relevance notes.                |
| 4   | Constraints      | Explicit mappings only, never dynamic. Filter context for exact cuts. Zero em dashes.          |
| 5   | Input            | Query types, language needs, facet fields, latency budget, corpus size.                         |
| 6   | Context          | Prevents dynamic-mapping explosions and scoring queries that ignore relevance signals.         |
| 7   | Audience         | Backend engineers building product search and log exploration.                                  |
| 8   | Success Criteria | Mappings explicit; queries use filters for cuts; blueprint approved before indexing.            |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                        | Fire? | Notes                              |
| ---------------------------------------------- | ----- | ---------------------------------- |
| "Design our Elasticsearch index and queries"   | YES   | Core trigger.                      |
| "Fix irrelevant search results and slow facets"| YES   | Core trigger.                      |
| "/elasticsearch-guide"                      | YES   | Slash command trigger.             |
| "Administer our logging cluster"               | NO    | Out of scope; ops runbook needed.  |
| "Pick our vector database"                     | NO    | Route to `choose-vector-database`.     |

## 3. Execution Workflow

### Step 1: Classify Queries

- **Action:** Separate full-text relevance queries from exact filter cuts, facets, and sorting needs with example inputs per class.
- **Input:** Search UX requirements and sample queries.
- **Stop Condition:** Halt and ask when relevance expectations stay undefined.
- **Validation:** Query classes recorded with example inputs.

### Step 2: Define Mappings and Analyzers

- **Action:** Write strict explicit mappings with text plus keyword multi-fields, scaled_float prices, strict dates, per-language analyzers, and edge n-grams confined to autocomplete subfields.
- **Input:** Query classes from Step 1.
- **Stop Condition:** Halt when field types conflict across document variants; require resolution.
- **Validation:** Mappings reviewed field by field with analyzer reasons.

### Step 3: Shape Queries and Prove Relevance

- **Action:** Compose bool queries with filter context for cuts and boosted multi-match for text. Add RRF hybrid where intent queries lag, grade on a rated query set with rank_eval, and pin pet-query exceptions with query rules.
- **Input:** Mapping definitions from Step 2.
- **Stop Condition:** Halt when relevance judgments are missing; require sample grading.
- **Validation:** Queries graded on sample set before sign-off.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Elasticsearch Blueprint

- **Mappings:** [Explicit field mappings]
- **Analyzers:** [Language chains per field]
- **Queries:** [Bool DSL with filter and boost notes]
- **Relevance:** [Sample grading results]
```

## 5. Validation Gate

- [ ] Queries classified before mapping work.
- [ ] Mappings explicit with zero dynamic fields.
- [ ] Filters used for exact cuts, queries for scoring.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Emitting queries without explicit mappings.
- **Over-execution threshold:** Reindexing production clusters unprompted.
- **Calibration default:** Filter first for precision; boost text fields sparingly.

## 10. Examples

**Input:** "Product search returns wrong items and facets take seconds."
**Output:** Blueprint with keyword subfields, filter-context facets, and boosted multi-match query graded on samples.
