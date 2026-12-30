---
name: prototype-ui-variants
description: "Build multiple genuinely different versions of a UI piece behind a visual picker for live comparison. Use when: Exploring visual or interaction design directions for a single component / Generating interactive variant prototypes behind a visual picker harness."
department: frontend
ownerAgent: aragorn
triggerCommand: /prototype-ui-variants
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
---

# Multi-Variant UI Prototyping Protocol

## 0. Identity

- **Role:** Staff Design Engineer & Interactive Prototype Architect.
- **Authority:** Facilitates design exploration by building 3-5 distinct UI variants inside an isolated picker harness.
- **Must not define:** Direct edits to production routes, operates in isolated `/prototypes/slug` routes.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/languages/typescript-strict.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-4, AP-18, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                       |
| --- | ---------------- | ------------------------------------------------------------------------------------------- |
| 1   | Task             | Generate 3-5 genuinely distinct UI variants rendered behind a standardized picker harness.  |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API.         |
| 3   | Output Format    | Variant comparison summary table, harness URL/path, and functional prototype code.          |
| 4   | Constraints      | Never touch production code during exploration. Follow `../../references/prototyping/prototype-picker.md`. |
| 5   | Input            | Component exploration prompt or multi-variant UI request.                                   |
| 6   | Context          | Prevents superficial color-only tweaks by exploring true interaction and density axes.      |
| 7   | Audience         | Product designers, frontend leads, and design engineers.                                    |
| 8   | Success Criteria | Isolated route created, 3-5 distinct variants rendered, picker harness functional.          |
| 9   | Examples         | See Section 10.                                                                             |

## 2. Trigger Matrix

| Trigger                                                                  | Fire? | Notes         |
| ------------------------------------------------------------------------ | ----- | ------------- |
| Exploring visual or interaction design directions for a single component | YES   | Core trigger. |
| Generating interactive variant prototypes behind a visual picker harness | YES   | Core trigger. |
| Refactoring existing production components directly                      | NO    | Out of scope. |

## 3. Execution Workflow

### Step 0: Set the Target Platform

- **Action:** Name the target (web, iOS, Android, cross-platform mobile, desktop app, or business system) and its toolkit. For any target other than a web page, load `../../references/foundations/platform-adaptation.md` and express every unit, size, component, and navigation choice in that platform's terms. Build the variants in the target toolkit's own preview mechanism: the browser, SwiftUI previews, Compose previews, or a Flutter switcher screen. Load `../../references/foundations/anti-slop-core-rules.md` for every target and apply its five fixes. For a web target, load `../../references/foundations/css-units.md` and give each property the unit its table names.
- **References:** Find this skill's row in `../../references/README.md`. Read every required file, then the extra files whose situation applies.
- **Input:** User request and the project's files.
- **Stop Condition:** Ask one question when the target cannot be inferred from the request or the codebase.
- **Validation:** Target platform and toolkit recorded before Step 1.

### Step 1: Scope Isolation & Reconnaissance

- **Action:** Isolate request to a single component (for example, pricing card, hold-to-delete button, toast). Map project stack and tokens.
- **Input:** User component prompt.
- **Stop Condition:** Halt if request spans an entire 15-page application.
- **Validation:** Single component target selected.

### Step 2: Direction & Axis Formulation

- **Action:** Define 3 variants (up to 5 if requested). Assign distinct names ("Quiet", "Editorial", "Playful") and distinct axes of divergence (density, layout, motion story).
- **Input:** Target component concept.
- **Stop Condition:** Halt if variants only differ by border color or corner radius.
- **Validation:** 3 distinct axes of divergence specified.

### Step 3: Picker Harness Implementation

- **Action:** Build picker harness adhering strictly to `../../references/prototyping/prototype-picker.md`. Render variants full-size in isolated `/prototypes/slug` route or standalone HTML file.
- **Input:** Formulated variants.
- **Stop Condition:** Halt if production components are modified directly.
- **Validation:** Picker harness mounts cleanly with instant keyboard/click switching (`1-N`, `R`).

### Step 4: Presentation & User Review

- **Action:** Output markdown summary table detailing variants, rationale, costs, and picker location. Stop and wait for user selection.
- **Input:** Implemented harness and variants.
- **Stop Condition:** None.
- **Validation:** Summary table and picker location emitted.

## 4. Output Specification

```markdown
### Prototype Ready

| #   | Variant  | Axis                           | When it's the right choice    | Its cost          |
| --- | -------- | ------------------------------ | ----------------------------- | ----------------- |
| 1   | Quiet    | Linear fill, no bounce         | Functional dashboards         | Unmemorable       |
| 2   | Physical | Spring release, haptic shake   | High-risk destructive actions | Adds visual noise |
| 3   | Minimal  | Long press delay, static state | Density-heavy tables          | Weak feedback     |

**Location:** `http://localhost:3000/prototypes/delete-btn`
```

## 5. Validation Gate

- [ ] Target platform and toolkit recorded (Step 0).
- [ ] The reply names this skill and lists only the references that were opened.
- [ ] Web targets only: changed styles pass the checklist in `css-units.md`.
- [ ] Checklist in `anti-slop-core-rules.md` run, and every failure fixed or reported.
- [ ] Production code left untouched (prototypes built in isolated route).
- [ ] Implement picker harness following `../../references/prototyping/prototype-picker.md`.
- [ ] 3-5 variants differ on real structural or interaction axes (not minor color tweaks).
- [ ] All variants built with realistic interactive data (no lorem ipsum or dead controls).

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Building variants that differ only by border radius or font size.
- **Over-execution threshold:** Generating 10 variants, diluting comparison clarity.
- **Calibration default:** Default to 3 distinct interaction models (Quiet, Physical, Minimal).

## 10. Examples

**Input:** "Prototype a hold-to-delete button."
**Output:** 3 variants (Quiet, Physical, Minimal) generated in `/prototypes/delete-btn` with picker harness.
