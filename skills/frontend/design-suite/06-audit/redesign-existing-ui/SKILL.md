---
name: redesign-existing-ui
description: "Audits existing codebases, diagnoses generic AI design patterns, and executes non-destructive visual upgrades. Use when: Request to upgrade, redesign, or polish existing app UI / Audit codebase for generic AI visual patterns."
department: frontend
ownerAgent: aragorn
triggerCommand: /redesign-existing-ui
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-9
  - AP-18
---

# Non-Destructive UI Audit & Redesign Engine

## 0. Identity

- **Role:** Lead UI Audit & Codebase Refactoring Architect.
- **Authority:** Audits existing web projects for AI design tropes and executes non-destructive styling refactors.
- **Must not define:** Breaking application state logic, backend routes, or data contracts.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/languages/typescript-strict.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-4, AP-18, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                            |
| --- | ---------------- | ------------------------------------------------------------------------------------------------ |
| 1   | Task             | Scan existing frontend code, audit design flaws, and refactor styles without breaking logic.     |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API.              |
| 3   | Output Format    | Targeted CSS/Tailwind refactoring edits, typography upgrades, and audit report.                  |
| 4   | Constraints      | Preserve all existing component logic, props, event handlers, and data bindings. Zero em-dashes. |
| 5   | Input            | Codebase files, component files, or styling sheets.                                              |
| 6   | Context          | Prevents total scratch rewrites when upgrading existing user interfaces.                         |
| 7   | Audience         | Frontend developers maintaining existing applications.                                           |
| 8   | Success Criteria | AI design tropes removed, visual hierarchy enhanced, zero functional regressions.                |
| 9   | Examples         | See Section 10.                                                                                  |

## 2. Trigger Matrix

| Trigger                                                 | Fire? | Notes                                 |
| ------------------------------------------------------- | ----- | ------------------------------------- |
| Request to upgrade, redesign, or polish existing app UI | YES   | Core trigger.                         |
| Audit codebase for generic AI visual patterns           | YES   | Core trigger.                         |
| Building brand new UI from scratch                      | NO    | Use `build-distinctive-ui`.         |
| Database query optimization                             | NO    | Out of scope.                         |
| Line-level compliance findings with rule IDs            | NO    | Route to `lint-ui-code`.            |
| Fix accessibility defects in one component              | NO    | Route to `fix-ui-components`.   |
| Heuristic scoring of a surface without changes          | NO    | Route to `score-ui-design`. |

## 3. Execution Workflow

### Step 0: Set the Target Platform

- **Action:** Name the target (web, iOS, Android, cross-platform mobile, desktop app, or business system) and its toolkit. For any target other than a web page, load `../../references/foundations/platform-adaptation.md` and express every unit, size, component, and navigation choice in that platform's terms. Upgrade inside the platform's conventions. A native app must not be restyled to look like a web page. Load `../../references/foundations/anti-slop-core-rules.md` for every target and apply its five fixes. For a web target, load `../../references/foundations/css-units.md` and give each property the unit its table names.
- **References:** Find this skill's row in `../../references/README.md`. Read every required file, then the extra files whose situation applies.
- **Input:** User request and the project's files.
- **Stop Condition:** Ask one question when the target cannot be inferred from the request or the codebase.
- **Validation:** Target platform and toolkit recorded before Step 1.

### Step 1: Codebase Scan & Framework Detection

- **Action:** Read current codebase styling method (Tailwind CSS, CSS Modules, Styled Components) and font configuration.
- **Input:** Source component files and configuration files.
- **Stop Condition:** Halt if codebase cannot be parsed or lacks source files.
- **Validation:** Styling method identified and recorded in audit log.

### Step 2: Diagnostic Audit

- **Action:** Judge the rendered interface and its source against the five fixes in `../../references/foundations/anti-slop-core-rules.md`. Also scan for pure `#000000` backgrounds, oversaturated accent colors, AI purple gradients, and cramped headline line-heights.
- **Input:** CSS and component source code.
- **Stop Condition:** Halt if zero issues are detected.
- **Validation:** Audit list generated detailing every flaw and proposed fix.

### Step 3: Non-Destructive Refactoring

- **Action:** Apply targeted visual upgrades while keeping all JavaScript/TypeScript logic, state, and props intact.
- **Input:** Diagnostic audit list and component code.
- **Stop Condition:** Halt if proposed refactor modifies component prop interfaces.
- **Validation:** Code compiles, tests pass, and visual fidelity improves.

## 4. Output Specification

```markdown
# UI Diagnostic Audit Report

## Detected Anti-Patterns

1. Typography: Headings and body share one size and weight, and body lines run past 100 characters.
2. Color: Pure `#000000` background causes harsh contrast against white text.
3. Spacing: Hero headline text wrapped to 5 lines inside narrow `max-w-md` container.

## Applied Refactor

- Kept the existing font. Set headings larger and heavier, and limited body text to `65ch`.
- Replaced background `#000000` with dark charcoal `#0a0a0a`.
- Expanded hero container to `max-w-5xl` to ensure 2-line headline layout.
```

## 5. Validation Gate

- [ ] Target platform and toolkit recorded (Step 0).
- [ ] The reply names this skill and lists only the references that were opened.
- [ ] Web targets only: changed styles pass the checklist in `css-units.md`.
- [ ] Checklist in `anti-slop-core-rules.md` run, and every failure fixed or reported.
- [ ] All original component props, state hooks, and event handlers preserved.
- [ ] No pure black `#000000` backgrounds remain.
- [ ] Headline containers allow horizontal flow (max 2-3 lines height).
- [ ] The existing font is kept unless the user asked for a new one. Headings and body are clearly different.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Changing only a single color variable without addressing line height or spacing.
- **Over-execution threshold:** Scrapping component architecture and rewriting from scratch.
- **Calibration default:** Mandatory for legacy UI polish and codebase redesigns.

## 10. Examples

**Input:** "Audit and redesign this React hero component without changing its props."
**Output:** Diagnostic report generated, Tailwind classes refactored, props preserved.
