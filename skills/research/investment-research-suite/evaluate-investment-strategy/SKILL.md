---
name: evaluate-investment-strategy
description: "Internal mode for checking a user-defined investment strategy, rule or backtest method. Run it through /investment-research-suite. Use when: Review this backtest methodology for look-ahead or survivorship bias / Evaluate a hypothetical investment rule using my supplied data / Evaluate a stated strategy, rule or backtest method within the investment-research suite.."
department: research
ownerAgent: gandalf
triggerCommand: /evaluate-investment-strategy
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-18
  - AP-21
  - AP-26
  - AP-28
  - AP-45
---

# Strategy Evaluation

## 0. Identity

- **Role:** Research Synthesizer. Owns bounded, source-cited investment research and education for the named task.
- **Authority:** Internal mode in the root /investment-research-suite Sauron workflow.
- **Must not define:** Personalized buy, sell, hold, price-target, position-size, tax or legal advice, broker access, trade execution, automated signals, guaranteed returns, or credential collection.
- **Normative base:** core/fellowship/gandalf.md, rules/engineering/architecture-boundaries.md, references/anti-patterns.md, and docs/06-safety-and-governance/skill-standard.md.
- **Anti-pattern gate:** AP-1 is blocked by a named instrument, market and date. AP-3 is blocked by the binary checks in Section 5. AP-18 is blocked by the output template in Section 4. AP-21 is blocked by the positive and negative triggers below. AP-26 is blocked by the explicit research-only boundary. AP-28 is blocked by stop conditions at each step. AP-45 is blocked by asking before any persistent write to a user record.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                                                                                                                                                                   |
| :-- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Task             | Review a specified strategy hypothesis, backtest summary or user-provided dataset for methodological gaps and clearly bounded historical observations.                                                                                                  |
| 2   | Target Tool      | Any runtime that can read Sauron skill instructions and public webpages. Browser availability is optional and must not be assumed.                                                                                                                      |
| 3   | Output Format    | Rule and universe, data and dates, reproducibility status, bias audit, gross or net cost assumptions, historical observations, sensitivity and limitations, next research checks.                                                                       |
| 4   | Constraints      | Research and education only. Use public sources or user-provided, preferably redacted files. No API keys, broker connections, private credentials, personal trade calls, orders or guarantees. Cite material claims and disclose stale or delayed data. |
| 5   | Input            | Rule definition, instrument universe, historical period, data source, benchmark, transaction-cost assumptions and any user-provided file.                                                                                                               |
| 6   | Context          | Historical results depend on data and methodology. No user API keys, brokerage connection or live order workflow.                                                                                                                                       |
| 7   | Audience         | Investors, educators and researchers reviewing a strategy as a hypothesis.                                                                                                                                                                              |
| 8   | Success Criteria | Makes the rule reproducible where possible, names biases and costs, separates historical observations from future uncertainty.                                                                                                                          |
| 9   | Examples         | See Section 10.                                                                                                                                                                                                                                         |

## 2. Trigger Matrix

| Trigger                                                                                     | Fire? | Notes                                                 |
| :------------------------------------------------------------------------------------------ | :---- | :---------------------------------------------------- |
| "Review this backtest methodology for look-ahead or survivorship bias"                      | YES   | Core trigger.                                         |
| "Evaluate a hypothetical investment rule using my supplied data"                            | YES   | Core trigger.                                         |
| "Evaluate a stated strategy, rule or backtest method within the investment-research suite." | YES   | Internal mode selected by /investment-research-suite. |
| "Promise future performance or optimize for a guaranteed return"                            | NO    | Outside scope or route to an educational workflow.    |
| "Run a live bot, connect a broker or size my personal account"                              | NO    | Outside scope or route to an educational workflow.    |

## 3. Execution Workflow

### Step 1: Set the scope

- **Action:** Specify universe, signal timing, rebalance frequency, holding rule, benchmark, sample dates and data availability.
- **Input:** Strategy statement and supplied dataset or report.
- **Stop Condition:** Stop if the strategy rule or data period is too vague to reproduce.
- **Validation:** The evaluation frame is explicit.

### Step 2: Gather evidence

- **Action:** Audit data provenance, survivorship, look-ahead, corporate actions, missing observations, selection and regime coverage.
- **Input:** Rule, data metadata and available output.
- **Stop Condition:** Stop numeric claims when raw data or formula definitions are unavailable.
- **Validation:** Potential bias and data gaps are documented.

### Step 3: Analyze and verify

- **Action:** Review fees, spreads, slippage, market impact, taxes if supplied, turnover, liquidity and sensitivity to assumptions.
- **Input:** Specified execution assumptions.
- **Stop Condition:** Do not invent a cost model or present pre-cost results as net results.
- **Validation:** Costs are included, excluded or labeled unknown.

### Step 4: Deliver the result

- **Action:** Report historical observations, limitations and next validation questions without forecasting returns.
- **Input:** Methodology review.
- **Stop Condition:** Do not recommend capital deployment, personal allocation or live execution.
- **Validation:** Output follows Section 4.

## 4. Output Specification

Use a Markdown report with these fields:

- **Scope:** Market, instrument, jurisdiction, date or data period.
- **Evidence:** Dated facts with direct source links.
- **Analysis:** Clearly labeled interpretation, calculation or requested educational explanation.
- **Risks and unknowns:** Material caveats and unavailable evidence.
- **Boundary:** State when no personal recommendation or execution is provided.

Rule and universe, data and dates, reproducibility status, bias audit, gross or net cost assumptions, historical observations, sensitivity and limitations, next research checks.

## 5. Validation Gate

- [ ] Signal timing prevents use of future data.
- [ ] Universe membership and delisted instruments are considered.
- [ ] Corporate actions and benchmark are defined.
- [ ] Trading costs, liquidity and turnover are stated.
- [ ] Historical performance is not represented as expected future return.
- [ ] No guarantee, account allocation or live trade action is supplied.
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

**Input:** A user supplies a monthly ETF rotation backtest. Inspect universe membership, signal timing, dividend adjustment, fees, spread and benchmark, then describe historical results only with limitations and no claim of future success.

**Execution:** Apply the positive trigger, enforce the matching negative triggers, collect dated public evidence or user-provided inputs, and stop at the boundary in Section 0.

**Output:** A dated, source-linked result in the Section 4 format with unknowns stated plainly.
