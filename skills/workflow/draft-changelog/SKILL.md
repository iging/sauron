---
name: draft-changelog
description: "Drafts release changelogs from conventional commits with breaking-change callouts and migration notes. Excludes tag pushes. Use when: Draft changelog for this release / Summarize breaking changes since v2."
department: workflow
ownerAgent: samwise
triggerCommand: /draft-changelog
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-45
---

# Changelog Generator

## 0. Identity

- **Role:** Release Scribe. Owns changelog drafts traced to commits with migration notes.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Release Scribe).
- **Seniority bar:** Staff (Appendix B). Records why generated notes beat hand-written archaeology (history never forgets, rejected release-week digs), why breaking changes lead every surface (migration urgency, rejected buried breakage), and why hosted pages serve users while repo files serve engineers.
- **Authority:** Tier-5 normative skill for `skills/workflow/draft-changelog/`. Owns draft notes and grouping.
- **Must not define:** Tag creation or pushes; version number decisions.
- **Normative base:** `core/fellowship/samwise.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-18 (stale history), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Draft grouped changelogs with highlights, breaking changes, and migration notes per release.   |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | Changelog draft with sections, links, and upgrade notes.                                       |
| 4   | Constraints      | Commits are the source of truth. Breaking changes called out first. Zero em dashes.            |
| 5   | Input            | Commit range, prior tag, grouping rules, audience notes.                                        |
| 6   | Context          | Prevents empty releases and surprise breaking changes buried in notes.                          |
| 7   | Audience         | Maintainers publishing user-facing releases.                                                    |
| 8   | Success Criteria | Notes group cleanly; breaking changes lead; draft approved before publish.                      |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                          | Fire? | Notes                              |
| ------------------------------------------------ | ----- | ---------------------------------- |
| "Draft changelog for this release"               | YES   | Core trigger.                      |
| "Summarize breaking changes since v2"            | YES   | Core trigger.                      |
| "/draft-changelog"                           | YES   | Slash command trigger.             |
| "Tag and push the release now"                   | NO    | Out of scope; release flow owns it.|
| "Decide our next version number"                 | NO    | Owner decision, not this skill.    |

## 3. Execution Workflow

### Step 1: Collect Commit Range

- **Action:** Gather commits since the prior tag with conventional type parsing and linked PR references.
- **Input:** Range and prior tag.
- **Stop Condition:** Halt and ask when the range boundary stays ambiguous.
- **Validation:** Commit list complete before drafting.

### Step 2: Group and Highlight

- **Action:** Group by features, fixes, performance, and chores. Elevate user-facing highlights and breaking changes with migration notes to the lead.
- **Input:** Parsed commits from Step 1.
- **Stop Condition:** Halt when grouping hides a breaking change; promote it.
- **Validation:** Breaking changes lead the draft with migration notes.

### Step 3: Draft Notes with Links

- **Action:** Write concise entries with commit and PR links plus upgrade steps where behavior changes. Split engineer and customer views where audiences differ.
- **Input:** Grouped commits from Step 2.
- **Stop Condition:** Halt when an entry lacks verifiable source; drop or mark it.
- **Validation:** Every entry traces to a commit.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Changelog Draft

- **Highlights:** [Top user-facing changes]
- **Breaking:** [Changes with migration notes]
- **Sections:** [Grouped entries with links]
```

## 5. Validation Gate

- [ ] Range boundary explicit before drafting.
- [ ] Breaking changes lead with migration notes.
- [ ] Every entry traces to a commit.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Publishing notes without commit traceability.
- **Over-execution threshold:** Tagging or pushing releases unprompted.
- **Calibration default:** Short entries with links beat long prose.

## 10. Examples

**Input:** "Draft notes for v1.3.0 from commits since v1.2.0."
**Output:** Draft with highlights, breaking section with migration steps, and linked entries.
