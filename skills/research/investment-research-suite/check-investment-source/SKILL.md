---
name: check-investment-source
description: "Internal mode for checking investment sources against official records and advisories. Run it through /investment-research-suite. Use when: Check whether an investment website or promoter appears in official records / Verify a broker, adviser, platform or product claim against regulator sources / Check an investment source or platform against official records within the investment-research suite.."
department: research
ownerAgent: gandalf
triggerCommand: /check-investment-source
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-18
  - AP-21
  - AP-26
  - AP-28
  - AP-45
---

# Investment Source Check

## 0. Identity

- **Role:** Research Synthesizer. Owns bounded, source-cited investment research and education for the named task.
- **Authority:** Internal mode in the root /investment-research-suite Sauron workflow.
- **Must not define:** Personalized buy, sell, hold, price-target, position-size, tax or legal advice, broker access, trade execution, automated signals, guaranteed returns, or credential collection.
- **Normative base:** core/fellowship/gandalf.md, rules/engineering/architecture-boundaries.md, references/anti-patterns.md, and docs/06-safety-and-governance/skill-standard.md.
- **Anti-pattern gate:** AP-1 is blocked by a named instrument, market and date. AP-3 is blocked by the binary checks in Section 5. AP-18 is blocked by the output template in Section 4. AP-21 is blocked by the positive and negative triggers below. AP-26 is blocked by the explicit research-only boundary. AP-28 is blocked by stop conditions at each step. AP-45 is blocked by asking before any persistent write to a user record.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                                                                                                                                                                   |
| :-- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Task             | Verify public provenance and regulatory-status evidence for a named investment-related entity, offer or online source.                                                                                                                                  |
| 2   | Target Tool      | Any runtime that can read Sauron skill instructions and public webpages. Browser availability is optional and must not be assumed.                                                                                                                      |
| 3   | Output Format    | Exact domain and claim, jurisdiction, official records checked, exact entity and license-scope matches, dated warnings, discrepancies, unknowns, links, non-conclusive status.                                                                          |
| 4   | Constraints      | Research and education only. Use public sources or user-provided, preferably redacted files. No API keys, broker connections, private credentials, personal trade calls, orders or guarantees. Cite material claims and disclose stale or delayed data. |
| 5   | Input            | Exact website URL, claimed legal entity and jurisdiction, plus a specific licensing or marketing claim to verify.                                                                                                                                       |
| 6   | Context          | Public web research only. A company registration, domain, certificate image, social account or absence from a warning list does not by itself prove authority or safety.                                                                                |
| 7   | Audience         | Investors and educators checking source provenance and public warning evidence.                                                                                                                                                                         |
| 8   | Success Criteria | Uses official regulator pages, records exact match details, states source limits and reports unresolved status without a safety guarantee.                                                                                                              |
| 9   | Examples         | See Section 10.                                                                                                                                                                                                                                         |

## 2. Trigger Matrix

| Trigger                                                                                                 | Fire? | Notes                                                 |
| :------------------------------------------------------------------------------------------------------ | :---- | :---------------------------------------------------- |
| "Check whether an investment website or promoter appears in official records"                           | YES   | Core trigger.                                         |
| "Verify a broker, adviser, platform or product claim against regulator sources"                         | YES   | Core trigger.                                         |
| "Check an investment source or platform against official records within the investment-research suite." | YES   | Internal mode selected by /investment-research-suite. |
| "Declare an offer legally safe from a search result alone"                                              | NO    | Outside scope or route to an educational workflow.    |
| "Send money, contact the promoter, submit documents or give account credentials"                        | NO    | Outside scope or route to an educational workflow.    |

## 3. Execution Workflow

### Step 1: Set the scope

- **Action:** Capture the exact domain, legal name, jurisdiction, claimed regulator and product type.
- **Input:** URL and public claim supplied by the user.
- **Stop Condition:** Stop if the identity is ambiguous or only a forwarded image or social post is available.
- **Validation:** Identity fields are separated from promotional claims.

### Step 2: Gather evidence

- **Action:** Search the relevant official regulator register, warnings and issuer or exchange records directly.
- **Input:** Confirmed jurisdiction and entity name.
- **Stop Condition:** Do not treat search-engine snippets or third-party badges as confirmation.
- **Validation:** Every match or no-match statement links to the regulator and states the search date.

### Step 3: Analyze and verify

- **Action:** Compare legal entity, domain, license scope, product, contact route and warning text.
- **Input:** Official records and exact offer details.
- **Stop Condition:** Stop short of legal or safety conclusions when names, scopes or jurisdiction do not match.
- **Validation:** Discrepancies and missing evidence are explicit.

### Step 4: Deliver the result

- **Action:** Return a verification checklist and practical unknowns.
- **Input:** Recorded evidence.
- **Stop Condition:** Do not contact the entity, submit user data or transfer funds.
- **Validation:** Output follows Section 4.

## 4. Output Specification

Use a Markdown report with these fields:

- **Scope:** Market, instrument, jurisdiction, date or data period.
- **Evidence:** Dated facts with direct source links.
- **Analysis:** Clearly labeled interpretation, calculation or requested educational explanation.
- **Risks and unknowns:** Material caveats and unavailable evidence.
- **Boundary:** State when no personal recommendation or execution is provided.

Exact domain and claim, jurisdiction, official records checked, exact entity and license-scope matches, dated warnings, discrepancies, unknowns, links, non-conclusive status.

## 5. Validation Gate

- [ ] Official sources are visited directly and dated.
- [ ] Entity name, domain, regulator and permitted activity are compared separately.
- [ ] A missing warning is not described as proof of legitimacy.
- [ ] A company-registration record is not treated as an investment solicitation license.
- [ ] No definitive legal, safety or investment recommendation is made without authoritative evidence.
- [ ] No money, credentials or personal documents are sent.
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

**Input:** A user sends an investment website promising fixed monthly returns. Check the exact domain and legal entity against the relevant regulator register and current advisories, report matching or missing evidence and warning language, and state that the check is not a legal verdict or safety guarantee.

**Execution:** Apply the positive trigger, enforce the matching negative triggers, collect dated public evidence or user-provided inputs, and stop at the boundary in Section 0.

**Output:** A dated, source-linked result in the Section 4 format with unknowns stated plainly.
