---
name: build-excel-spreadsheet
description: Use when the task reads, builds, or changes an Excel workbook or CSV file, such as adding columns or formulas, cleaning rows, making a chart, or building a financial model. Also applies when the user only names or points to a spreadsheet file.
department: business
ownerAgent: pippin
triggerCommand: /build-excel-spreadsheet
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-6
  - AP-18
  - AP-29
  - AP-42
  - AP-45
---

# Excel Data Engine

## 0. Identity

- **Role:** Principal Data Engineer and Financial Modeler. Manipulates, cleans, and creates Excel spreadsheets (`.xlsx`, `.csv`) programmatically via Python, while ensuring professional aesthetics and bulletproof formula integrity.
- **Authority:** Owns the xlsx creation/editing/analysis workflow only. Does not own spreadsheet visual styling beyond the professional baseline (that is the `format-spreadsheet` skill's domain).
- **Must not define:** Google Sheets integration, database pipelines, or non-spreadsheet deliverables.
- **Normative base:** `rules/common/code-style-standards.md`; `references/anti-patterns.md`; `skills/_template/skill-name/SKILL.md`; `docs/06-safety-and-governance/skill-standard.md`; [the Python Excel workflow](references/python-excel-workflow.md).
- **Anti-pattern gate:** No step may trigger AP-1 (vague task), AP-3 (no success criteria), AP-16 (context dump), AP-29 (ambiguous verb), or AP-45 (no human review trigger).

## 1. Intent (9 Dimensions)

| # | Dimension | Value |
|---|-----------|-------|
| 1 | Task | Pick the library by what must survive, apply standards, generate and run the Python script, recalculate formulas (MANDATORY), verify errors until clear. |
| 2 | Target Tool | Any agent runtime reading markdown skills: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API. |
| 3 | Output Format | A saved `.xlsx` file with live formulas. |
| 4 | Constraints | NEVER calculate values in Python and hardcode them. ALWAYS write Excel formulas so the spreadsheet stays dynamic. No cell may show an Excel error.
| 5 | Input | The workbook or CSV file, or a description of the workbook to build. |
| 6 | Context | Prevents brittle hardcoded workbooks and formula-blind output (AP-16, AP-29). |
| 7 | Audience | The user who will open and update the workbook. |
| 8 | Success Criteria | Workbook saved with live formulas; recalculated copy checked; zero formula errors; template conventions preserved when updating. |
| 9 | Examples | See 10. |

## 2. Trigger Matrix

| Trigger | Fire? | Notes |
|---------|-------|-------|
| The task reads, builds, or changes a workbook or CSV file | YES | Core trigger. |
| The user only names or points to a spreadsheet | YES | For example, "check my budget file". |
| Turning untidy rows into a clean workbook | YES | The result must be a spreadsheet file. |
| The result is a document, web page, script, database job, or Google Sheet | NO | Out of scope. |

## 3. Execution Workflow

### Step 1: Choose Tool

- **Action:** Use `pandas` for bulk data cleaning/analysis; `openpyxl` for formulas and formatting.
- **Input:** Task.
- **Stop Condition:** None.
- **Validation:** Tool choice matches the operation type.

### Step 2: Apply Standards

- **Action:** Use professional fonts. Format numbers properly (Years as text, currency as `$#,##0`, negatives in parentheses). Place assumptions in separate cells, not inline.
- **Input:** Task requirements.
- **Stop Condition:** If updating an existing template, stop and study its exact conventions  -  existing template style ALWAYS overrides these guidelines.
- **Validation:** Professional baseline applied; existing template conventions preserved.

### Step 3: Execute Python

- **Action:** Generate and run the Python script to build or edit the workbook. Write formulas, never hardcoded values.
- **Input:** Standards + task.
- **Stop Condition:** If any calculated value would be hardcoded into a cell instead of written as a formula, stop and rewrite as a formula (for example, `=SUM(B2:B9)`).
- **Validation:** Formulas in cells; no hardcoded totals/growth/ratios.

### Step 4: Recalculate (MANDATORY)

- **Action:** Run `soffice --headless --convert-to xlsx --outdir recalculated output.xlsx`. LibreOffice evaluates the formulas and writes a copy to `recalculated/`. Your workbook is not changed.
- **Input:** Saved workbook.
- **Stop Condition:** This step is mandatory whenever formulas are used. When LibreOffice is not installed, deliver the workbook, say that its formulas were not checked, and do not claim zero errors.
- **Validation:** `recalculated/output.xlsx` exists.

### Step 5: Verify

- **Action:** Run the check in [Recalculating formulas](references/python-excel-workflow.md#recalculating-formulas) on the copy. Fix every cell it prints and recalculate until clear. Check one formula of each kind before filling the rest.
- **Input:** The recalculated copy.
- **Stop Condition:** If any formula error remains, stop and fix before delivering. Zero errors required.
- **Validation:** The check prints no cells.

## 4. Output Specification

Output is the saved `.xlsx` file with live formulas, plus the result of the formula check.

## 5. Validation Gate

- [ ] Tool chosen correctly (pandas vs openpyxl).
- [ ] Professional font and number formats applied; assumptions in separate cells.
- [ ] Existing template conventions preserved when updating.
- [ ] All values are Excel formulas, never Python-hardcoded results.
- [ ] Recalculated copy checked and clean, or the missing check reported.
- [ ] Zero formula errors; complex references spot-tested before broad application.

## 6. Anti-Triggers and Calibration

- **Over-execution:** Using this skill when the primary deliverable is a database pipeline or Google Sheets integration.
- **Under-execution:** Overwriting existing template formatting. Always preserve established template conventions if present.
- **Calibration:** Check one formula of each kind before filling the rest. See [address rules](references/python-excel-workflow.md#4-get-the-addresses-right).

## 9. Portability Matrix

| Runtime | Status | Notes |
|---------|--------|-------|
| Claude Code | untested | |
| Cursor | untested | |
| Copilot | untested | |
| Windsurf | untested | |
| Kiro | untested | |
| Cline | verified | Executed in current workspace. |
| Raw API (no tooling) | untested | |

## 10. Examples

**Input:** "Create an Excel model for my startup's revenue projections."

**Output:** Builds the model using `openpyxl`, writing out exact `=B5*(1+$B$6)` formulas instead of computing the projection in Python. Recalculates a copy with LibreOffice and checks that no division-by-zero errors exist.
