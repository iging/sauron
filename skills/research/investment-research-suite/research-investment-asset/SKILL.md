---
name: research-investment-asset
description: "Internal mode for primary-source research on named companies, funds and public instruments. Run it through /investment-research-suite. Use when: Research a ticker, listed company, ETF, public bond or REIT / Compare instrument mechanics, fees, disclosures or risks / Research a named public company, fund or instrument within the investment-research suite.."
department: research
ownerAgent: gandalf
triggerCommand: /research-investment-asset
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-18
  - AP-21
  - AP-26
  - AP-28
  - AP-45
---

# Public Asset Research

## 0. Identity

- **Role:** Research Synthesizer. Owns bounded, source-cited investment research and education for the named task.
- **Authority:** Internal mode in the root /investment-research-suite Sauron workflow.
- **Must not define:** Personalized buy, sell, hold, price-target, position-size, tax or legal advice, broker access, trade execution, automated signals, guaranteed returns, or credential collection.
- **Normative base:** core/fellowship/gandalf.md, rules/engineering/architecture-boundaries.md, references/anti-patterns.md, and docs/06-safety-and-governance/skill-standard.md.
- **Anti-pattern gate:** AP-1 is blocked by a named instrument, market and date. AP-3 is blocked by the binary checks in Section 5. AP-18 is blocked by the output template in Section 4. AP-21 is blocked by the positive and negative triggers below. AP-26 is blocked by the explicit research-only boundary. AP-28 is blocked by stop conditions at each step. AP-45 is blocked by asking before any persistent write to a user record.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                                                                                                                                                                   |
| :-- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Task             | Analyze a specified public company, ETF, fund, bond, REIT or other publicly documented instrument using a bounded, source-cited checklist.                                                                                                              |
| 2   | Target Tool      | Any runtime that can read Sauron skill instructions and public webpages. Browser availability is optional and must not be assumed.                                                                                                                      |
| 3   | Output Format    | Identity, as-of date, instrument mechanics, primary-source facts, labeled calculations, key risks, open questions, source links.                                                                                                                        |
| 4   | Constraints      | Research and education only. Use public sources or user-provided, preferably redacted files. No API keys, broker connections, private credentials, personal trade calls, orders or guarantees. Cite material claims and disclose stale or delayed data. |
| 5   | Input            | Instrument name or identifier, exchange or jurisdiction if known, research date, and comparison question.                                                                                                                                               |
| 6   | Context          | Equities and funds are the default. Other public assets may include bonds, FX, commodities, listed derivatives and digital assets. Product terms vary by jurisdiction.                                                                                  |
| 7   | Audience         | Investors and learners studying public-market instruments.                                                                                                                                                                                              |
| 8   | Success Criteria | Identifies the correct instrument, relies on current filings and terms, labels calculations and estimates, and explains risks without prescribing an action.                                                                                            |
| 9   | Examples         | See Section 10.                                                                                                                                                                                                                                         |

## 2. Trigger Matrix

| Trigger                                                                                     | Fire? | Notes                                                 |
| :------------------------------------------------------------------------------------------ | :---- | :---------------------------------------------------- |
| "Research a ticker, listed company, ETF, public bond or REIT"                               | YES   | Core trigger.                                         |
| "Compare instrument mechanics, fees, disclosures or risks"                                  | YES   | Core trigger.                                         |
| "Research a named public company, fund or instrument within the investment-research suite." | YES   | Internal mode selected by /investment-research-suite. |
| "Choose an investment for my personal finances or give a buy or sell price"                 | NO    | Outside scope or route to an educational workflow.    |
| "Execute an order or access a private account"                                              | NO    | Outside scope or route to an educational workflow.    |

## 3. Execution Workflow

### Step 1: Set the scope

- **Action:** Resolve identifier, share class, exchange, currency and security type.
- **Input:** Name, ticker, public link or supplied document.
- **Stop Condition:** Stop if multiple instruments match and the mismatch could change the analysis.
- **Validation:** Identity is confirmed from an exchange, issuer or regulator source.

### Step 2: Gather evidence

- **Action:** Gather the latest primary disclosure, product terms, exchange notice and relevant official statistics.
- **Input:** Resolved instrument and public sources.
- **Stop Condition:** Stop unsupported claims when filings, prospectus, contract terms or source timestamps cannot be found.
- **Validation:** Source dates and instrument-specific definitions are recorded.

### Step 3: Analyze and verify

- **Action:** Analyze only metrics relevant to the question and explain formula, period, accounting basis and limitations.
- **Input:** Verified disclosures and requested comparison criteria.
- **Stop Condition:** Do not use an opaque score, analyst target or stale quote as a fact.
- **Validation:** Each computed metric is reproducible or clearly labeled unavailable.

### Step 4: Deliver the result

- **Action:** Summarize business or instrument mechanics, evidence, risks, open questions and links.
- **Input:** Verified analysis.
- **Stop Condition:** Do not say the user should buy, sell, hold or transact.
- **Validation:** Output follows Section 4 and the validation gate.

## 4. Output Specification

Use a Markdown report with these fields:

- **Scope:** Market, instrument, jurisdiction, date or data period.
- **Evidence:** Dated facts with direct source links.
- **Analysis:** Clearly labeled interpretation, calculation or requested educational explanation.
- **Risks and unknowns:** Material caveats and unavailable evidence.
- **Boundary:** State when no personal recommendation or execution is provided.

Identity, as-of date, instrument mechanics, primary-source facts, labeled calculations, key risks, open questions, source links.

## 5. Validation Gate

- [ ] Ticker, exchange, security class and currency match official records.
- [ ] Fund fees, holdings and objectives come from current issuer documents where available.
- [ ] Company metrics identify reporting period, units and accounting basis.
- [ ] Forecasts, consensus estimates and valuation scenarios are labeled, not facts.
- [ ] Derivative and crypto risks, including borrowed exposure, settlement, custody or protocol risks, are described when applicable.
- [ ] No personalized recommendation or target price appears.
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

**Input:** Compare the stated fees and holdings of two ETFs. Verify symbols against issuer and exchange pages, use current fact sheets or prospectuses, note their dates and explain overlap without saying which one the user should buy.

**Execution:** Apply the positive trigger, enforce the matching negative triggers, collect dated public evidence or user-provided inputs, and stop at the boundary in Section 0.

**Output:** A dated, source-linked result in the Section 4 format with unknowns stated plainly.
