---
name: define-enterprise-context
description: "Record the production standards a system really needs in the project's docs/context folder: security, deployment, recovery, observability, compliance, and other concerns that apply, and audit existing documents for drift. Use when: Define enterprise context / Document enterprise architecture and production standards / Bootstrap enterprise project context / audit documentation drift."
department: architecture
ownerAgent: gandalf
triggerCommand: /define-enterprise-context
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-6
  - AP-11
  - AP-18
  - AP-26
  - AP-42
  - AP-44
  - AP-45
---

# Define Enterprise Context

## 0. Identity

- **Role:** Master Planner. Owns discovery of production concerns with approval gates.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Master Planner).
- **Seniority bar:** Staff (Appendix B). Judges which concerns apply, because covering irrelevant ones hides the missing ones.
- **Authority:** Creates, updates, and audits documents in `docs/context/` of the user's project.
- **Must not define:** Application code, infrastructure code, migrations, or global rules.
- **Normative base:** `core/fellowship/gandalf.md`, `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, [the output contract](references/output-contract.md), and the basis files in `references/software-engineering/` (`context/software-engineering/` in the Sauron repository).
- **Anti-pattern gate:** Blocks vague tasks, missing scope boundaries, and writing without human review.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                           |
| --- | ---------------- | ------------------------------------------------------------------------------- |
| 1   | Task             | Document the production standards that apply to this system, and nothing else.  |
| 2   | Target Tool      | Any agent runtime that reads Markdown skills.                                   |
| 3   | Output Format    | Topic files in `docs/context/` and a short summary in chat.                     |
| 4   | Constraints      | No invented targets, vendors, or controls. Approval before writing.             |
| 5   | Input            | User answers, manifests, infrastructure and pipeline files, existing documents. |
| 6   | Context          | A standard that nobody agreed to misleads every agent that reads it.            |
| 7   | Audience         | Architects, leads, owners, and the agents who build from these documents.       |
| 8   | Success Criteria | Every applicable concern is recorded or listed as open, with sources.           |
| 9   | Examples         | See Section 10.                                                                 |

## 2. Trigger Matrix

| Trigger                                                          | Fire? | Notes                              |
| ---------------------------------------------------------------- | ----- | ---------------------------------- |
| "Define enterprise context / document enterprise architecture"   | YES   | Core trigger.                      |
| "Bootstrap enterprise project context / audit documentation drift" | YES | Core trigger.                      |
| `/define-enterprise-context` or `/scaffold-enterprise-context`   | YES   | Core trigger.                      |
| A first idea for a simple app                                    | NO    | Route to `define-core-domains`.    |
| Feature planning on a documented codebase                        | NO    | Route to `engineering-loop-suite`. |

## 3. Execution Workflow

### Step 1: Read What Exists

- **Action:** Read the [output contract](references/output-contract.md). Confirm the project root. Read `docs/context/`, instruction files, manifests, infrastructure and pipeline files. Report older context locations.
- **Input:** The workspace.
- **Stop Condition:** Ask which root to use when the workspace holds several projects.
- **Validation:** Known facts are listed with their sources.

### Step 2: Decide What Applies

- **Action:** Mark each of the 23 domains in the [domain index](references/context-domains.md) as applies, does not apply, or unknown. For applicable domains, read their basis files in `references/software-engineering/<domain>/`. Show the result for correction.
- **Input:** The known facts.
- **Stop Condition:** Wait for the user's correction.
- **Validation:** Every unknown has a question or an open entry.

### Step 3: Fill the Gaps

- **Action:** Follow the [interview protocol](references/interview-protocol.md) for applicable gaps only.
- **Input:** Applicable concerns with missing facts.
- **Stop Condition:** Wait after each batch of questions.
- **Validation:** Answers are recorded as given, and deferred items are open.

### Step 4: Agree the File List

- **Action:** Name the files to create or update, their sections, the concerns judged not applicable, and the open questions.
- **Input:** The gathered facts.
- **Stop Condition:** Halt and wait for confirmation before writing or changing any document.
- **Validation:** Explicit human review is recorded.

### Step 5: Write or Audit

- **Action:** Write the approved files into `docs/context/` following the contract, and update the index. For an audit, report drifted and unsupported statements with their location and change them only after approval.
- **Input:** The approved list.
- **Stop Condition:** Do not write outside `docs/context/`.
- **Validation:** No placeholders or empty sections. Each file ends with its sources. Run `sauron context check` when the CLI is available and fix what it reports.

### Step 6: Automatic Folder Structure Proposal

- **Action:** Run [propose-folder-structure](../propose-folder-structure/SKILL.md) when the system has application code and no approved layout is recorded.
- **Input:** The documents in `docs/context/`.
- **Stop Condition:** Ask only when a missing fact changes the proposed layout. The no src/ rule remains in force: create no folders, source files, or moves.
- **Validation:** Only `docs/context/folder-structure.md` is written. When the step does not apply or the skill is not installed, say so.

### Step 7: Verification and Handoff Summary

- **Action:** Present the summary and offer the one-line pointer for `AGENTS.md`.
- **Input:** The written files.
- **Stop Condition:** Wait for the developer's next instruction.
- **Validation:** Output matches Section 4.

## 4. Output Specification

```markdown
# Enterprise Context Summary: [project]

- **Location:** docs/context/
- **Written or updated:** [file and what changed]
- **Concerns that do not apply:** [concern and reason]
- **Drift found:** [location and statement, for an audit]
- **Open questions:** [question and the file that needs it]
```

## 5. Validation Gate

- [ ] Each concern was judged for relevance.
- [ ] Every statement traces to the user, a project file, or the code.
- [ ] No file exists for a concern that does not apply.
- [ ] All files are directly inside `docs/context/`.
- [ ] Open points are listed, not guessed.
- [ ] Explicit user approval received before writing.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Skipping a concern that clearly applies because nobody mentioned it.
- **Over-execution threshold:** Documenting disaster recovery or compliance the system does not have.
- **Calibration default:** Raise a possibly relevant concern as a question, not as a document.

## 10. Examples

**Input:** "/define-enterprise-context for our multi-tenant billing API."
**Output:** The agent reads the repository, lists which concerns apply, asks about tenant isolation, recovery targets, and compliance, then writes only the confirmed files such as `security.md` and `deployment.md` with the open questions listed.
