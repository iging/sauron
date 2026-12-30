---
name: define-core-domains
description: "Turn a project idea or brain dump into accurate foundation documents in the project's own docs/context folder: requirements, architecture, domain and data model, and only what else the project needs, with nothing invented. Use when: Here is my idea / Define core domains or project foundation specs / Write the PRD, architecture, schema, and task breakdown."
department: architecture
ownerAgent: gandalf
triggerCommand: /define-core-domains
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-6
  - AP-11
  - AP-12
  - AP-18
  - AP-26
  - AP-42
  - AP-44
  - AP-45
---

# Define Core Domains

## 0. Identity

- **Role:** Master Planner. Owns the path from a raw idea to approved foundation documents.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Master Planner).
- **Seniority bar:** Staff (Appendix B). Asks before writing because a wrong document is copied into every later decision.
- **Authority:** Creates and updates documents in `docs/context/` of the user's project. Changes nothing else without approval.
- **Must not define:** Application code, runtime adapters, or global rules.
- **Normative base:** `core/fellowship/gandalf.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, [the output contract](references/output-contract.md), and the basis files in `references/core-domains/` (`context/core-domains/` in the Sauron repository).
- **Anti-pattern gate:** Blocks vague tasks, missing success criteria, missing scope boundaries, and writing without human review.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                              |
| --- | ---------------- | ---------------------------------------------------------------------------------- |
| 1   | Task             | Turn an idea into foundation documents that state only what is established.         |
| 2   | Target Tool      | Any agent runtime that reads Markdown skills.                                      |
| 3   | Output Format    | Topic files in `docs/context/` and a short summary in chat.                        |
| 4   | Constraints      | No invented facts, placeholders, or unneeded sections. Approval before writing.    |
| 5   | Input            | The user's idea, answers, and any existing project files.                          |
| 6   | Context          | Later work treats these documents as the source of truth.                          |
| 7   | Audience         | The project owner and the agents who build the product.                            |
| 8   | Success Criteria | Every statement has a source, open points are listed, and the owner approves.      |
| 9   | Examples         | See Section 10.                                                                    |

## 2. Trigger Matrix

| Trigger                                                    | Fire? | Notes                                         |
| ---------------------------------------------------------- | ----- | --------------------------------------------- |
| "Here is my idea: [brain dump]"                            | YES   | Core trigger.                                 |
| "Define core domains / project foundation / PRD / schema"  | YES   | Core trigger.                                 |
| "Turn this idea into a buildable project specification"    | YES   | Core trigger.                                 |
| `/define-core-domains` or `/define-foundation`             | YES   | Core trigger.                                 |
| Feature work on a project that already has its documents   | NO    | Route to `engineering-loop-suite`.            |
| Production hardening and enterprise standards              | NO    | Route to `define-enterprise-context`.         |
| "Design the UI mockups"                                    | NO    | Route to `design-suite`.                      |

## 3. Execution Workflow

### Step 1: Read What Exists

- **Action:** Read the [output contract](references/output-contract.md). Confirm the project root. Read `docs/context/`, instruction files, manifests, and relevant code. Report older context locations.
- **Input:** The user's message and the workspace.
- **Stop Condition:** Ask which root to use when the workspace holds several projects.
- **Validation:** Known facts are listed with their sources.

### Step 2: Fill the Gaps

- **Action:** Go through every basis file in `references/core-domains/`, decide which apply, and use the applicable ones to find missing facts. Follow the [interview protocol](references/interview-protocol.md).
- **Input:** The known facts and the gaps.
- **Stop Condition:** Wait after each batch of questions.
- **Validation:** The files to be written have what they need, and the rest is listed as open.

### Step 3: Agree the File List

- **Action:** Name each file to create or update (named by the contract's merge map), why this project needs it, which sections it will have, which basis files do not apply, and what stays open.
- **Input:** The gathered facts.
- **Stop Condition:** Wait for approval before writing.
- **Validation:** No file or section is on the list without evidence.

### Step 4: Write the Documents

- **Action:** Write the approved files into `docs/context/` following the contract, and update `docs/context/README.md`.
- **Input:** The approved list.
- **Stop Condition:** Ask before replacing or removing existing content.
- **Validation:** No placeholders, empty sections, or unsourced statements. Each file ends with its sources. Run `sauron context check` when the CLI is available and fix what it reports.

### Step 5: Automatic Folder Structure Proposal

- **Action:** Run [propose-folder-structure](../propose-folder-structure/SKILL.md) when the product will have application code and its stack is established. Pass the confirmed facts.
- **Input:** The documents in `docs/context/`.
- **Stop Condition:** Ask only when a missing fact changes the proposed layout. The no src/ rule remains in force: create no application folders or source files.
- **Validation:** Only `docs/context/folder-structure.md` is written. When the step does not apply or the skill is not installed, say so in the review.

### Step 6: Final Review and Approval

- **Action:** List the files, the main points, and the open questions. Offer the one-line pointer for `AGENTS.md`.
- **Input:** The written files.
- **Stop Condition:** Adjust and present again when the user asks for changes.
- **Validation:** Approval is recorded.

## 4. Output Specification

```markdown
# Foundation Summary: [project]

- **Location:** docs/context/
- **Written:** [file and what it records]
- **Not written:** [topic and why it does not apply]
- **Open questions:** [question and the file that needs it]
```

## 5. Validation Gate

- [ ] Existing files and manifests were read before the first question.
- [ ] Every statement traces to the user, a project file, or the code.
- [ ] Only files and sections with real content exist.
- [ ] All files are directly inside `docs/context/`.
- [ ] Open points are listed, not guessed.
- [ ] User approval recorded.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Writing from an idea without confirming what is missing.
- **Over-execution threshold:** Producing a full document set for a small idea, or writing code.
- **Calibration default:** Fewer accurate files over many thin ones.

## 10. Examples

**Input:** "I want a command line tool that renames my photos by date."
**Output:** A few questions about file types and conflicts, then `product-requirements.md`, a short `architecture.md`, and the index. No data model, API, or design system.
