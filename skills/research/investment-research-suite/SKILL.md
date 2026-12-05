---
name: investment-research-suite
description: "One investment-research workflow for PH, U.S. and global markets, assets, portfolios, strategies, sources, journals and process education, plus 50/30/20 budgeting, Rule of 72, emergency funds, credit use and retirement. No personal recommendations or trade execution. Use when: Research PH, U.S. or global market, sector or macro context / Research or compare a named public company, fund or instrument / Describe exposure, overlap or data quality in supplied holdings."
department: research
ownerAgent: gandalf
triggerCommand: /investment-research-suite
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-18
  - AP-21
  - AP-26
  - AP-28
  - AP-45
---

# Investment Research

## 0. Identity

- **Role:** Investment Research Orchestrator. Directs bounded public-market research and education through one root invocation.
- **Authority:** Root Sauron workflow skill for skills/research/investment-research-suite/ and its seven internal mode guides.
- **Must not define:** Personalized buy, sell, hold, price-target, position-size, tax or legal advice, broker access, trade execution, automated signals, guaranteed returns, or credential collection.
- **Normative base:** core/fellowship/gandalf.md, rules/engineering/architecture-boundaries.md, references/anti-patterns.md, and docs/06-safety-and-governance/skill-standard.md.
- **Anti-pattern gate:** AP-1 requires a bounded research question. AP-3 uses Section 5. AP-18 uses Section 4. AP-21 uses the trigger matrix. AP-26 enforces the research-only boundary. AP-28 uses step stop conditions. AP-45 requires an explicit request before any persistent write.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                                                                                 |
| :-- | :--------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Task             | Research public markets and explain general money rules through one entrypoint that selects relevant internal modes and references.                                   |
| 2   | Target Tool      | Any runtime that can read Sauron skill files and access public sources. Browser availability is not assumed.                                                          |
| 3   | Output Format    | One integrated, source-linked Markdown brief using Section 4.                                                                                                         |
| 4   | Constraints      | Use public sources or user-supplied files. No personal recommendations, private credentials, broker access, order execution or return guarantees.                     |
| 5   | Input            | User question, relevant market or jurisdiction, date or period, requested depth, public links or supplied files.                                                      |
| 6   | Context          | Covers PH, U.S. and global public markets, public assets, general investing education, money habits and the seven internal modes.                                     |
| 7   | Audience         | Investors, learners and public educators who need reusable, sourced research.                                                                                         |
| 8   | Success Criteria | Uses one /investment-research-suite invocation, selects only relevant modes, cites material facts, timestamps data and separates facts, interpretations and unknowns. |
| 9   | Examples         | See Section 10.                                                                                                                                                       |

## 2. Trigger Matrix

| User intent                                                                         | Fire? | Internal mode                |
| :---------------------------------------------------------------------------------- | :---- | :--------------------------- |
| Research PH, U.S. or global market, sector or macro context                         | YES   | review-market                |
| Research or compare a named public company, fund or instrument                      | YES   | research-investment-asset    |
| Describe exposure, overlap or data quality in supplied holdings                     | YES   | review-portfolio             |
| Explain neutral research steps, risk concepts or instrument mechanics               | YES   | explain-trade-risk           |
| Structure supplied investment notes or review past process                          | YES   | write-investor-journal       |
| Evaluate a stated strategy, rule or backtest method                                 | YES   | evaluate-investment-strategy |
| Check an investment source or platform against official records                     | YES   | check-investment-source      |
| Explain general budgeting, saving, debt, emergency-fund or retirement heuristics    | YES   | references/money-rules.md    |
| Ask what to buy, sell or hold, or request personal targets or allocation            | NO    | Outside scope                |
| Place or automate a trade, connect a broker, provide credentials or promise returns | NO    | Outside scope                |

## 3. Execution Workflow

### Internal mode selector

| Mode                | Use when                                                                      | Internal guide                                                                 |
| :------------------ | :---------------------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| Market review       | The request needs dated market, sector or macro context.                      | [review-market/SKILL.md](review-market/SKILL.md)                               |
| Asset research      | The request names a company, fund or public instrument.                       | [research-investment-asset/SKILL.md](research-investment-asset/SKILL.md)       |
| Portfolio review    | The user supplied a preferably redacted holdings file.                        | [review-portfolio/SKILL.md](review-portfolio/SKILL.md)                         |
| Trade process       | The user asks how to research or understand hypothetical risks and mechanics. | [explain-trade-risk/SKILL.md](explain-trade-risk/SKILL.md)                     |
| Investor journal    | The user asks to structure their supplied notes or past outcomes.             | [write-investor-journal/SKILL.md](write-investor-journal/SKILL.md)             |
| Strategy evaluation | The user supplied a method, rule or backtest to examine.                      | [evaluate-investment-strategy/SKILL.md](evaluate-investment-strategy/SKILL.md) |
| Source check        | The user asks to check a source, promoter or platform.                        | [check-investment-source/SKILL.md](check-investment-source/SKILL.md)           |

The nested guides are internal modes. Read and apply the relevant guide within the current /investment-research-suite run. Do not ask the user to invoke a separate child command. For a request spanning modes, chain only the relevant guides and return one integrated result.

For compound requests, use market context before asset analysis when it helps answer the question. Review supplied holdings after identifying the relevant instruments and exposures. Evaluate a stated strategy against its evidence and assumptions. Use source checking on its own or before relying on a questioned source. Use journal mode only with notes supplied by the user. Trade-process education can run on its own. Do not run all modes by default.

### Optional money-rules reference

Read [references/money-rules.md](references/money-rules.md) only for general budgeting, saving, debt, emergency-fund, credit-use, investing-habit or retirement-rule questions. It is not needed for routine market or company research. Treat every rule as a heuristic unless the source establishes otherwise. When using it for a Wealth Habit Plan phase, explain only the relevant rule in very simple Taglish and give one short example.

### Step 1: Bound the task

- **Action:** Identify the market, jurisdiction, instrument, date or period, requested output and any supplied file. Select one or more relevant modes.
- **Input:** User request, public links and user-supplied files.
- **Stop Condition:** Stop or ask one concise question if ambiguity changes the market, instrument or requested analysis. Stop at requests for personal recommendations, private account access or execution.
- **Validation:** The task maps to one or more rows in Section 2.

### Step 2: Apply internal mode guidance

- **Action:** Read each selected nested SKILL.md and follow its workflow in this invocation. Read the optional money-rules reference only when relevant. Keep unrelated material unloaded.
- **Input:** Selected mode table and requested deliverable.
- **Stop Condition:** Stop a mode when its evidence or required input is unavailable. Label the gap rather than filling it by guesswork.
- **Validation:** Each selected guide or reference exists under this suite and contributes to the same final result.

### Step 3: Gather and verify evidence

- **Action:** Prefer official filings, exchange notices, regulator records and official statistics. Use [references/source-directory.md](references/source-directory.md) only for broad source discovery. Corroborate material claims and record dates, units, currency, market session and delay status when relevant.
- **Input:** Research frame, public sources and supplied data.
- **Stop Condition:** Mark a claim unknown when sources conflict, evidence is stale, access is blocked or primary support is missing.
- **Validation:** Material facts have inspectable dated sources. Interpretations and assumptions are labeled.

### Step 4: Synthesize one result

- **Action:** Combine relevant mode findings into one concise report and retain useful mode-specific detail.
- **Input:** Verified findings and requested format.
- **Stop Condition:** Stop before writing to a persistent user record unless the user requested that exact write.
- **Validation:** The report follows Sections 4 and 5 and does not imply a personal trade recommendation.

## 4. Output Specification

Use one Markdown report:

- **Scope:** Market, instrument, jurisdiction, date or data period.
- **Evidence:** Dated facts with direct links to source records.
- **Analysis:** Clearly labeled interpretation, calculation or educational explanation.
- **Mode coverage:** The relevant internal modes used. Omit modes that were not needed.
- **Risks and unknowns:** Material caveats, conflicts and unavailable evidence.
- **Boundary:** State that the result is research or education, not a personal recommendation or execution.

For money-rule questions, name the source, label the rule as a heuristic when appropriate, and include a short example with the main caveat.

## 5. Validation Gate

- [ ] One /investment-research-suite workflow handles the request. The user is not asked to call a child mode.
- [ ] Only relevant internal guides were used, and their paths exist under this suite.
- [ ] Scope names the market, instrument and date or states what is unavailable.
- [ ] Material claims link to primary or appropriately qualified sources.
- [ ] Reported market data includes timestamp, currency, session and delay status when relevant.
- [ ] Facts, interpretations, assumptions and unknowns are separated.
- [ ] No personal recommendation, trade signal, execution, guaranteed outcome or tax or legal conclusion appears.
- [ ] No credential or broker connection was requested or used.
- [ ] Money rules are source-linked, labeled as heuristics when appropriate and localized to the requested country.
- [ ] A Wealth Habit Plan phase using the money-rules reference is explained in very simple Taglish with a short example.
- [ ] Persistent records are changed only when the user explicitly asks for that write.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** A material claim has no inspectable source, a data value lacks a date or unit, or a supplied field is silently guessed. Stop that claim and label it unverified.
- **Over-execution threshold:** The task becomes personalized financial advice, broker operation, an order, a signal, a guaranteed outcome or an unrequested persistent write. Stop before that action.
- **Calibration default:** Prefer a concise, current and primary-source answer. Use one mode for narrow tasks and combine modes only when the request needs them.

## 9. Portability Matrix

| Runtime     | Status                         | Notes                                                              |
| :---------- | :----------------------------- | :----------------------------------------------------------------- |
| Codex       | Portable                       | Automatic discovery depends on installation and runtime support.   |
| Claude Code | Portable                       | Sauron installation and skill loading determine activation.        |
| Cursor      | Portable                       | Use as instruction content. Command support varies.                |
| Copilot     | Portable                       | Use as agent instructions. Local activation rules vary.            |
| Windsurf    | Portable                       | Use as instruction content. Command support varies.                |
| Kiro        | Portable                       | Use as agent instructions. Local activation rules vary.            |
| Cline       | Portable                       | Use as instruction content. Local activation rules vary.           |
| Raw API     | Portable with explicit loading | Include this file and provide public research tools in the caller. |

Portability describes instruction format only. No runtime, browser, data feed, legal interpretation or financial outcome has been independently validated by this file.

## 10. Examples

**Input:** Use /investment-research-suite to explain Philippine bank equities, compare two named companies from public filings, and describe overlap in my redacted holdings file.

**Execution:** Apply review-market for relevant context, research-investment-asset for the named companies and review-portfolio for the supplied file. Read and follow all three internal guides during the same invocation. Do not ask the user to call each mode.

**Output:** One dated, source-linked report with market context, company facts, descriptive holdings exposure, risks and unknowns. It makes no personal buy, sell or allocation recommendation.

**Input:** Explain the 50/30/20 budget and Rule of 72 for a Wealth Habit Plan phase in Taglish.

**Execution:** Read references/money-rules.md, select only those two rules, retain their caveats, and translate them into simple Taglish.

**Output:** A short explanation with one numeric example and a note that both percentages and return estimates are guides, not guarantees.
