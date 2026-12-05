---
name: explain-trade-risk
description: "Internal mode for neutral investment research, risk concepts and instrument mechanics. Run it through /investment-research-suite. Use when: Create a neutral pre-trade checklist for a hypothetical setup / Explain risk concepts, order types or instrument mechanics / Explain neutral research steps, risk concepts or instrument mechanics within the investment-research suite.."
department: research
ownerAgent: gandalf
triggerCommand: /explain-trade-risk
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-18
  - AP-21
  - AP-26
  - AP-28
  - AP-45
---

# Trade Process Education

## 0. Identity

- **Role:** Research Synthesizer. Owns bounded, source-cited investment research and education for the named task.
- **Authority:** Internal mode in the root /investment-research-suite Sauron workflow.
- **Must not define:** Personalized buy, sell, hold, price-target, position-size, tax or legal advice, broker access, trade execution, automated signals, guaranteed returns, or credential collection.
- **Normative base:** core/fellowship/gandalf.md, rules/engineering/architecture-boundaries.md, references/anti-patterns.md, and docs/06-safety-and-governance/skill-standard.md.
- **Anti-pattern gate:** AP-1 is blocked by a named instrument, market and date. AP-3 is blocked by the binary checks in Section 5. AP-18 is blocked by the output template in Section 4. AP-21 is blocked by the positive and negative triggers below. AP-26 is blocked by the explicit research-only boundary. AP-28 is blocked by stop conditions at each step. AP-45 is blocked by asking before any persistent write to a user record.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                                                                                                                                                                   |
| :-- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Task             | Explain a reusable, non-personal process for reviewing an investment or hypothetical trade idea, including instrument mechanics and risk questions.                                                                                                     |
| 2   | Target Tool      | Any runtime that can read Sauron skill instructions and public webpages. Browser availability is optional and must not be assumed.                                                                                                                      |
| 3   | Output Format    | Purpose, instrument mechanics, pre-trade research questions, generic risk concepts, data and event caveats, official sources.                                                                                                                           |
| 4   | Constraints      | Research and education only. Use public sources or user-provided, preferably redacted files. No API keys, broker connections, private credentials, personal trade calls, orders or guarantees. Cite material claims and disclose stale or delayed data. |
| 5   | Input            | A general process question or hypothetical instrument, market, time horizon and supplied assumptions.                                                                                                                                                   |
| 6   | Context          | Education only. Personal suitability, tax treatment and execution depend on circumstances and jurisdiction and are out of scope.                                                                                                                        |
| 7   | Audience         | Investors and learners seeking a repeatable decision process.                                                                                                                                                                                           |
| 8   | Success Criteria | Explains assumptions and risks, teaches reusable checks and never turns them into individualized trade instructions.                                                                                                                                    |
| 9   | Examples         | See Section 10.                                                                                                                                                                                                                                         |

## 2. Trigger Matrix

| Trigger                                                                                                       | Fire? | Notes                                                 |
| :------------------------------------------------------------------------------------------------------------ | :---- | :---------------------------------------------------- |
| "Create a neutral pre-trade checklist for a hypothetical setup"                                               | YES   | Core trigger.                                         |
| "Explain risk concepts, order types or instrument mechanics"                                                  | YES   | Core trigger.                                         |
| "Explain neutral research steps, risk concepts or instrument mechanics within the investment-research suite." | YES   | Internal mode selected by /investment-research-suite. |
| "Give me an entry, stop, target, position size or signal for my account"                                      | NO    | Outside scope or route to an educational workflow.    |
| "Place an order, connect a broker or automate trading"                                                        | NO    | Outside scope or route to an educational workflow.    |

## 3. Execution Workflow

### Step 1: Set the scope

- **Action:** Classify the request as instrument education, process design or a personal trade call.
- **Input:** User question and optional hypothetical assumptions.
- **Stop Condition:** If it asks for a personal entry, exit, target, position size or signal, reframe to general education and state the boundary.
- **Validation:** A non-personal scope is explicit.

### Step 2: Gather evidence

- **Action:** Explain instrument mechanics, source freshness, liquidity, fees, event risk and relevant downside scenarios.
- **Input:** Public product terms and user-supplied hypothetical inputs.
- **Stop Condition:** Stop if current quotes or contract terms are unavailable and label them unverified.
- **Validation:** Risk factors and assumptions are listed.

### Step 3: Analyze and verify

- **Action:** Provide a reusable checklist and explain risk terms without assigning personal numbers.
- **Input:** Verified product facts and scope.
- **Stop Condition:** Do not calculate an account-specific order quantity or tell the user to place an order.
- **Validation:** Checklist questions are neutral and actionable as research tasks.

### Step 4: Deliver the result

- **Action:** Return the process, limits and official references.
- **Input:** Completed educational checklist.
- **Stop Condition:** Do not create a signal, alert or order.
- **Validation:** Output follows Section 4.

## 4. Output Specification

Use a Markdown report with these fields:

- **Scope:** Market, instrument, jurisdiction, date or data period.
- **Evidence:** Dated facts with direct source links.
- **Analysis:** Clearly labeled interpretation, calculation or requested educational explanation.
- **Risks and unknowns:** Material caveats and unavailable evidence.
- **Boundary:** State when no personal recommendation or execution is provided.

Purpose, instrument mechanics, pre-trade research questions, generic risk concepts, data and event caveats, official sources.

## 5. Validation Gate

- [ ] No entry, exit, stop, target, order size or signal for the user is supplied.
- [ ] Generic examples are clearly hypothetical.
- [ ] borrowed exposure, options expiry, liquidity, slippage and fees are covered where relevant.
- [ ] Source dates and quote delays are explicit.
- [ ] No broker connection or order execution occurs.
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

**Input:** What belongs in an options-risk checklist? Explain expiration, payoff, volatility, liquidity, assignment and maximum-loss mechanics using a hypothetical contract, without selecting a contract or trade for the user.

**Execution:** Apply the positive trigger, enforce the matching negative triggers, collect dated public evidence or user-provided inputs, and stop at the boundary in Section 0.

**Output:** A dated, source-linked result in the Section 4 format with unknowns stated plainly.
