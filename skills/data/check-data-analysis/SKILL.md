---
name: check-data-analysis
description: "Check that an analysis answers the question asked: definitions, rows lost or doubled, missing values, and every number produced by run code. Use when: Check these numbers / Analyze this spreadsheet or CSV / Does this chart answer my question."
department: data
ownerAgent: merry
triggerCommand: /check-data-analysis
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-6
  - AP-28
  - AP-45
  - AP-53
---

# Check Data Analysis

## 0. Identity

- **Role:** Quality Gatekeeper. Owns pass and fail verdicts on analytical results with evidence.
- **Authority:** Tier-5 normative skill for `skills/data/check-data-analysis/`.
- **Must not define:** Spreadsheet construction (`build-excel-spreadsheet`) or visual styling.
- **Normative base:** `core/fellowship/merry.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks totals written from memory and silent row changes.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                          |
| --- | ---------------- | ------------------------------------------------------------------------------ |
| 1   | Task             | Produce or verify numbers that can be traced and repeated.                     |
| 2   | Target Tool      | Any agent runtime that can run code on the data.                               |
| 3   | Output Format    | Answer, definitions, reconciliation, and caveats.                              |
| 4   | Constraints      | Never modify the source file. Every reported number comes from executed code.  |
| 5   | Input            | Data files or query results and the question.                                  |
| 6   | Context          | Code can run cleanly and still answer a different question.                    |
| 7   | Audience         | People who are not analysts as much as people who are.                         |
| 8   | Success Criteria | Totals reconcile and assumptions are stated.                                   |
| 9   | Examples         | See Section 10.                                                                |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                                  |
| -------------------------------------------- | ----- | -------------------------------------- |
| "The totals, sums, averages, or counts look wrong" | YES | Core trigger. |
| "Reconcile a sales export, dataset, or finance report" | YES | Core trigger. |
| "Check these numbers"                        | YES   | Core trigger.                          |
| "Analyze this spreadsheet or CSV"            | YES   | Core trigger.                          |
| "Does this chart answer my question"         | YES   | Core trigger.                          |
| "/check-data-analysis"                       | YES   | Slash command trigger.                 |
| "Build me a formatted tracker"               | NO    | Route to `build-excel-spreadsheet`.    |
| "Make this database query faster"            | NO    | Route to `optimize-postgres-queries`.  |

## 3. Execution Workflow

### Step 1: Pin the Question

- **Action:** Restate the question, the unit being counted, the time window, the filters, and the definition of each metric.
- **Input:** The request.
- **Stop Condition:** Ask when two readings give different answers.
- **Validation:** The user can accept or correct the definitions.

### Step 2: Inspect Before Computing

- **Action:** Report row and column counts, types, missing values, duplicates, date ranges, and odd values. Work on a copy.
- **Input:** Source data.
- **Stop Condition:** Stop if the data cannot answer the question.
- **Validation:** The profile is shown.

### Step 3: Compute and Reconcile

- **Action:** Run code for every number. Track row counts before and after each filter and join. Reconcile totals against the source in a second way.
- **Input:** Defined metrics.
- **Stop Condition:** Stop when rows appear or disappear without explanation.
- **Validation:** The counts add up.

### Step 4: Check the Reading

- **Action:** Test the conclusion against small samples, outliers, and missing data. Separate what the data shows from what it only suggests.
- **Input:** Results.
- **Stop Condition:** Do not claim cause from correlation.
- **Validation:** Each claim has a number and a caveat where needed.

## 4. Output Specification

```markdown
# Analysis Check

- **Answer:** [one sentence]
- **Definitions:** [metric, filter, window]
- **Reconciliation:** [rows in, rows out, totals]
- **Caveats:** [what limits the answer]
- **Reproduce:** [code or steps]
```

## 5. Validation Gate

- [ ] Every number came from executed code.
- [ ] Row changes are explained.
- [ ] Definitions are stated.
- [ ] The source file is unchanged.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Reading totals off a preview.
- **Over-execution threshold:** Modelling when a count answers the question.
- **Calibration default:** Show the reconciliation even for simple sums.

## 10. Examples

**Input:** "What was our revenue last month from this export?"
**Output:** The check finds refunds stored as positive rows, shows the total both ways, and asks which definition of revenue to use.
