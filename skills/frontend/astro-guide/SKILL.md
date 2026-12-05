---
name: astro-guide
description: "Builds Astro content sites with islands, content collections, and zero-JavaScript defaults. Excludes application backend design. Use when: Build our docs site in Astro / Cut JavaScript on our marketing pages."
department: frontend
ownerAgent: legolas
triggerCommand: /astro-guide
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-42
  - AP-45
---

# Astro Principles

## 0. Identity

- **Role:** Interface Builder. Owns static-first page composition with surgical island placement.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Interface Builder).
- **Seniority bar:** Staff (Appendix B). Records why zero-JS defaults beat framework shells on content sites (payload discipline compounds per page, rejected SPA-for-blogs), why directive choice decides performance (hydration timing is the budget, rejected load-everywhere), and why single runtimes beat multi-framework novelty.
- **Authority:** Tier-5 normative skill for `skills/frontend/astro-guide/`. Owns island and collection guidance.
- **Must not define:** Application backends; CMS administration.
- **Normative base:** `core/fellowship/legolas.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and Astro 5 practice.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-18 (stale state), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce Astro sites with typed collections, islands, and performance budgets.                   |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | Site plan with collections, islands, and budget notes.                                         |
| 4   | Constraints      | Zero JavaScript by default. Islands hydrated per directive. Zero em dashes.                    |
| 5   | Input            | Content model, page types, interactive widgets, performance budget.                             |
| 6   | Context          | Prevents framework-heavy builds for content sites that need speed.                              |
| 7   | Audience         | Frontend engineers shipping docs, blogs, and marketing sites.                                   |
| 8   | Success Criteria | Collections typed; islands justified; risky changes approved first.                              |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                          | Fire? | Notes                              |
| ------------------------------------------------ | ----- | ---------------------------------- |
| "Build our docs site in Astro"                   | YES   | Core trigger.                      |
| "Cut JavaScript on our marketing pages"          | YES   | Core trigger.                      |
| "/astro-guide"                              | YES   | Slash command trigger.             |
| "Build a realtime dashboard app"                 | NO    | Wrong tool; needs app framework.   |
| "Administer our headless CMS"                    | NO    | Out of scope for this skill.       |

## 3. Execution Workflow

### Step 1: Model Content Collections

- **Action:** Define collections with schemas, slugs, and draft rules per content type. Add server islands for dynamic regions without full-page dynamism.
- **Input:** Content model and page types.
- **Stop Condition:** Halt and ask when a content type lacks schema.
- **Validation:** Collections typed with validation before layout work.

### Step 2: Place Islands Sparingly

- **Action:** Mark interactive widgets as islands with hydration directives matched to urgency (load, visible, idle, media, only). Justify each island and each added framework runtime.
- **Input:** Interactive widget list and budget.
- **Stop Condition:** Halt when an island lacks justification; require static alternative first.
- **Validation:** Island list reviewed with directives.

### Step 3: Enforce Performance Budget

- **Action:** Set JavaScript, image, and font budgets per template with measurement hooks. Share cross-island state through framework-agnostic stores, never component internals.
- **Input:** Performance budget from user.
- **Stop Condition:** Halt when a template exceeds budget; require cuts.
- **Validation:** Budgets recorded with measurement method.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Astro Plan

- **Collections:** [Typed schemas per type]
- **Islands:** [Widgets with directives]
- **Budget:** [JS and asset caps per template]
```

## 5. Validation Gate

- [ ] Collections typed before layouts.
- [ ] Every island carries justification.
- [ ] Budgets recorded with measurement.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Adding islands without budget review.
- **Over-execution threshold:** Building app backends unprompted.
- **Calibration default:** Static first; island only with proof of need.

## 10. Examples

**Input:** "Rebuild our blog in Astro with interactive demos."
**Output:** Plan with typed post collection, two justified islands, and JS budget per template.
