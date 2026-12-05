---
name: review-market
description: "Internal mode for dated PH, U.S. and global market, sector and macro context. Run it through /investment-research-suite. Use when: Summarize what is moving the Philippine, U.S. or global market / Review a sector or macro event using current sources / Review a dated market, sector or macro brief within the investment-research suite.."
department: research
ownerAgent: gandalf
triggerCommand: /review-market
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-18
  - AP-21
  - AP-26
  - AP-28
  - AP-45
---

# Public Market Review

## 0. Identity

- **Role:** Research Synthesizer. Owns bounded, source-cited investment research and education for the named task.
- **Authority:** Internal mode in the root /investment-research-suite Sauron workflow.
- **Must not define:** Personalized buy, sell, hold, price-target, position-size, tax or legal advice, broker access, trade execution, automated signals, guaranteed returns, or credential collection.
- **Normative base:** core/fellowship/gandalf.md, rules/engineering/architecture-boundaries.md, references/anti-patterns.md, and docs/06-safety-and-governance/skill-standard.md.
- **Anti-pattern gate:** AP-1 is blocked by a named instrument, market and date. AP-3 is blocked by the binary checks in Section 5. AP-18 is blocked by the output template in Section 4. AP-21 is blocked by the positive and negative triggers below. AP-26 is blocked by the explicit research-only boundary. AP-28 is blocked by stop conditions at each step. AP-45 is blocked by asking before any persistent write to a user record.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                                                                                                                                                                   |
| :-- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Task             | Produce an evidence-based snapshot of a specified market, sector or asset-class context over a bounded date window.                                                                                                                                     |
| 2   | Target Tool      | Any runtime that can read Sauron skill instructions and public webpages. Browser availability is optional and must not be assumed.                                                                                                                      |
| 3   | Output Format    | Market and session, as-of timestamp, observed moves, dated events and official data, plausible explanations, risks and unknowns, sources.                                                                                                               |
| 4   | Constraints      | Research and education only. Use public sources or user-provided, preferably redacted files. No API keys, broker connections, private credentials, personal trade calls, orders or guarantees. Cite material claims and disclose stale or delayed data. |
| 5   | Input            | Jurisdiction or market, date window, asset or sector focus, and desired brief length.                                                                                                                                                                   |
| 6   | Context          | Public sources only. Data can be delayed and revisions matter. Equity-first context may include rates, FX, bonds, commodities, REITs and digital assets.                                                                                                |
| 7   | Audience         | Investors and educators who need a timestamped market context brief.                                                                                                                                                                                    |
| 8   | Success Criteria | Accurately dates the observation window, uses official market and macro sources, explains drivers as hypotheses and states uncertainty.                                                                                                                 |
| 9   | Examples         | See Section 10.                                                                                                                                                                                                                                         |

## 2. Trigger Matrix

| Trigger                                                                              | Fire? | Notes                                                 |
| :----------------------------------------------------------------------------------- | :---- | :---------------------------------------------------- |
| "Summarize what is moving the Philippine, U.S. or global market"                     | YES   | Core trigger.                                         |
| "Review a sector or macro event using current sources"                               | YES   | Core trigger.                                         |
| "Review a dated market, sector or macro brief within the investment-research suite." | YES   | Internal mode selected by /investment-research-suite. |
| "Tell me what to buy or sell today or predict a guaranteed market move"              | NO    | Outside scope or route to an educational workflow.    |
| "Make a personalized asset allocation or execute a trade"                            | NO    | Outside scope or route to an educational workflow.    |

## 3. Execution Workflow

### Step 1: Set the scope

- **Action:** Set market, session, date window, currency and asset scope.
- **Input:** Prompt and available public market sources.
- **Stop Condition:** Stop if the user requests real-time data that the available source cannot establish.
- **Validation:** Scope and data-freshness limits are stated.

### Step 2: Gather evidence

- **Action:** Collect index or market facts, exchange releases, relevant macro data and event dates from primary sources.
- **Input:** Bounded scope and current public webpages.
- **Stop Condition:** Stop or label unavailable series when exchange access, timestamps or definitions are missing.
- **Validation:** Each numeric market fact has a source and as-of time.

### Step 3: Analyze and verify

- **Action:** Compare plausible explanations and separate confirmed events from market commentary.
- **Input:** Dated evidence and independent context sources.
- **Stop Condition:** Do not infer causality from price co-movement alone.
- **Validation:** Causal language is qualified and disagreements are visible.

### Step 4: Deliver the result

- **Action:** Present a concise market brief with risks, unknowns and source links.
- **Input:** Verified evidence.
- **Stop Condition:** Do not turn the brief into a buy, sell or hold signal or personal allocation.
- **Validation:** Output matches Section 4.

## 4. Output Specification

Use a Markdown report with these fields:

- **Scope:** Market, instrument, jurisdiction, date or data period.
- **Evidence:** Dated facts with direct source links.
- **Analysis:** Clearly labeled interpretation, calculation or requested educational explanation.
- **Risks and unknowns:** Material caveats and unavailable evidence.
- **Boundary:** State when no personal recommendation or execution is provided.

Market and session, as-of timestamp, observed moves, dated events and official data, plausible explanations, risks and unknowns, sources.

## 5. Validation Gate

- [ ] Every percentage specifies period, currency or index and source.
- [ ] Current versus historical information is separated.
- [ ] Data revisions and delays are disclosed when relevant.
- [ ] Event correlation is not asserted as causation without evidence.
- [ ] No trade call, price target or personal allocation is supplied.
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

**Input:** Give me a one-week PH market review. Use the requested week, PSE notices and BSP or PSA releases, label delayed data, then report observed market facts and possible drivers without forecasting a trade.

**Execution:** Apply the positive trigger, enforce the matching negative triggers, collect dated public evidence or user-provided inputs, and stop at the boundary in Section 0.

**Output:** A dated, source-linked result in the Section 4 format with unknowns stated plainly.
