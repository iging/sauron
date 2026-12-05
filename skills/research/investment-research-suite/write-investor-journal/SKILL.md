---
name: write-investor-journal
description: "Internal mode for structuring user-supplied investment notes and outcomes. Run it through /investment-research-suite. Use when: Turn my supplied notes into an investment decision journal entry / Review my past process against the criteria I chose / Structure supplied investment notes or review past process within the investment-research suite.."
department: research
ownerAgent: gandalf
triggerCommand: /write-investor-journal
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-18
  - AP-21
  - AP-26
  - AP-28
  - AP-45
---

# Investor Journal

## 0. Identity

- **Role:** Research Synthesizer. Owns bounded, source-cited investment research and education for the named task.
- **Authority:** Internal mode in the root /investment-research-suite Sauron workflow.
- **Must not define:** Personalized buy, sell, hold, price-target, position-size, tax or legal advice, broker access, trade execution, automated signals, guaranteed returns, or credential collection.
- **Normative base:** core/fellowship/gandalf.md, rules/engineering/architecture-boundaries.md, references/anti-patterns.md, and docs/06-safety-and-governance/skill-standard.md.
- **Anti-pattern gate:** AP-1 is blocked by a named instrument, market and date. AP-3 is blocked by the binary checks in Section 5. AP-18 is blocked by the output template in Section 4. AP-21 is blocked by the positive and negative triggers below. AP-26 is blocked by the explicit research-only boundary. AP-28 is blocked by stop conditions at each step. AP-45 is blocked by asking before any persistent write to a user record.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                                                                                                                                                                   |
| :-- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Task             | Create a factual, hindsight-aware record from user-supplied notes without reconstructing missing intent or implying a journal entry is advice.                                                                                                          |
| 2   | Target Tool      | Any runtime that can read Sauron skill instructions and public webpages. Browser availability is optional and must not be assumed.                                                                                                                      |
| 3   | Output Format    | Date and instrument, decision context available at the time, stated thesis, risks and uncertainties, user-stated plan, later outcome, process review, unanswered questions.                                                                             |
| 4   | Constraints      | Research and education only. Use public sources or user-provided, preferably redacted files. No API keys, broker connections, private credentials, personal trade calls, orders or guarantees. Cite material claims and disclose stale or delayed data. |
| 5   | Input            | User-supplied decision notes, dates, stated thesis, planned risks, outcome and optional self-review questions.                                                                                                                                          |
| 6   | Context          | Do not infer motives or fill missing figures. Keep hindsight outcomes separate from information available at decision time.                                                                                                                             |
| 7   | Audience         | Investors who want a consistent record for their own learning.                                                                                                                                                                                          |
| 8   | Success Criteria | Separates contemporaneous rationale from later outcome, records uncertainty and preserves user intent without advice.                                                                                                                                   |
| 9   | Examples         | See Section 10.                                                                                                                                                                                                                                         |

## 2. Trigger Matrix

| Trigger                                                                                            | Fire? | Notes                                                 |
| :------------------------------------------------------------------------------------------------- | :---- | :---------------------------------------------------- |
| "Turn my supplied notes into an investment decision journal entry"                                 | YES   | Core trigger.                                         |
| "Review my past process against the criteria I chose"                                              | YES   | Core trigger.                                         |
| "Structure supplied investment notes or review past process within the investment-research suite." | YES   | Internal mode selected by /investment-research-suite. |
| "Tell me what trade to make next or generate buy or sell alerts"                                   | NO    | Outside scope or route to an educational workflow.    |
| "Write private financial details to a file without an explicit request"                            | NO    | Outside scope or route to an educational workflow.    |

## 3. Execution Workflow

### Step 1: Set the scope

- **Action:** Extract only supplied facts and identify missing fields.
- **Input:** Notes or table provided by the user.
- **Stop Condition:** Stop when date, instrument or chronology cannot be distinguished and ask for the smallest necessary clarification.
- **Validation:** No invented trade detail is present.

### Step 2: Gather evidence

- **Action:** Separate decision-time thesis, evidence, uncertainty and stated risk controls from later price movement and outcome.
- **Input:** Chronological user notes and public links if provided.
- **Stop Condition:** Do not rewrite a past decision as if its outcome were knowable in advance.
- **Validation:** Each statement is tagged by when it became known.

### Step 3: Analyze and verify

- **Action:** Apply only user-selected review questions and summarize process observations.
- **Input:** Journal entry and review criteria.
- **Stop Condition:** Do not infer a diagnosis, suitability judgment or future signal.
- **Validation:** The review identifies evidence-based learning points.

### Step 4: Deliver the result

- **Action:** Return the entry in chat or save only to the exact file the user requested.
- **Input:** Reviewed journal entry.
- **Stop Condition:** Pause before any persistent write when destination or authorization is absent.
- **Validation:** Output has no unnecessary account or identity data.

## 4. Output Specification

Use a Markdown report with these fields:

- **Scope:** Market, instrument, jurisdiction, date or data period.
- **Evidence:** Dated facts with direct source links.
- **Analysis:** Clearly labeled interpretation, calculation or requested educational explanation.
- **Risks and unknowns:** Material caveats and unavailable evidence.
- **Boundary:** State when no personal recommendation or execution is provided.

Date and instrument, decision context available at the time, stated thesis, risks and uncertainties, user-stated plan, later outcome, process review, unanswered questions.

## 5. Validation Gate

- [ ] No missing entry, fill, fee or outcome is invented.
- [ ] Information known at decision time is separated from hindsight.
- [ ] User-selected criteria are used as written.
- [ ] Sensitive identifiers are excluded.
- [ ] No next-trade recommendation or auto-alert is created.
- [ ] Persistent write occurs only when explicitly requested.
- [ ] The final response distinguishes source facts from the agent's interpretation.
- [ ] The user can inspect the source links and data dates.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** A material claim has no inspectable source, a data value lacks a date or unit, or a user-supplied field is silently guessed. Stop that claim and label it unverified.
- **Over-execution threshold:** The workflow becomes a personalized recommendation, financial plan, tax or legal opinion, broker operation, order, signal or persistent write that the user did not request. Stop before that action.
- **Calibration default:** Prefer a short, current, primary-source answer. Expand only when the user asks for a deeper brief or the question needs multiple asset classes or jurisdictions.

## 9. Portability Matrix

| Runtime     | Status                         | Notes                                                                  |
| :---------- | :----------------------------- | :--------------------------------------------------------------------- |
| Codex       | Portable                       | Automatic skill discovery depends on installation and runtime support. |
| Claude Code | Portable                       | Sauron installation and skill loading determine activation.            |
| Cursor      | Portable                       | Use as instruction content, command support varies.                    |
| Copilot     | Portable                       | Use as agent instructions, local activation rules vary.                |
| Windsurf    | Portable                       | Use as instruction content, command support varies.                    |
| Kiro        | Portable                       | Use as agent instructions, local activation rules vary.                |
| Cline       | Portable                       | Use as instruction content, command support varies.                    |
| Raw API     | Portable with explicit loading | Include this file and provide public research tools in the caller.     |

Portability describes instruction format only. No runtime, browser, data feed, legal interpretation or financial outcome has been independently validated by this file.

## 10. Examples

**Input:** A user gives a dated note and closing price. Preserve the original thesis, add the outcome as later evidence, note that the outcome alone does not validate the process, and return the structured entry without suggesting a new position.

**Execution:** Apply the positive trigger, enforce the matching negative triggers, collect dated public evidence or user-provided inputs, and stop at the boundary in Section 0.

**Output:** A dated, source-linked result in the Section 4 format with unknowns stated plainly.
