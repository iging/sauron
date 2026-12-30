---
name: design-suite
description: Designs, enhances, fixes, and reviews interfaces for web, mobile, desktop apps, and business systems. Use when asked to design, enhance, improve, redesign, polish, or check any UI, page, screen, or brand look. Picks one design skill for the request, names it, reads its required references, and reports which ones were read.
department: frontend
ownerAgent: aragorn
triggerCommand: /design-suite
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-18
  - AP-26
  - AP-28
---

# Design Engineering Suite Router (v2.0.0)

## 0. Identity

- **Role:** System Architect. Owns design system routing shape with explicit dispatch maps to stage sub-skills.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (System Architect).
- **Seniority bar:** Staff (Appendix B). Records why staged dispatch beats monolithic design prompts (each stage owns its quality bar, rejected god-prompts) and why routers never implement (separation keeps dispatch auditable, rejected executing routers).
- **Authority:** Normative root router for this folder.
- **Must not define:** Direct frontend code implementation, routing hands off to specialized stage sub-skills.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`, `docs/context/design-system.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-4, AP-18, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                               |
| --- | ---------------- | ----------------------------------------------------------------------------------- |
| 1   | Task             | Classify design requests into 6 lifecycle stages and dispatch to sub-skills.        |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API. |
| 3   | Output Format    | Named skill, the finished work, and the list of references read.                    |
| 4   | Constraints      | No direct UI code generation in router. Zero em-dashes.                             |
| 5   | Input            | User UI prompt, feature design idea, image comp, animation audit, or redesign.      |
| 6   | Context          | Prevents templated AI design output and unguided aesthetic selection.               |
| 7   | Audience         | Autonomous agents and developers building user interfaces.                          |
| 8   | Success Criteria | Exactly one target design skill resolved and executed deterministically.            |
| 9   | Examples         | See Section 10.                                                                     |

## 2. Trigger Matrix

From here on, every path starts at the folder that holds this file, wherever it is installed.

### Start here

The user never needs to give a file path. Match the plain request, in any language, to one row.

| The user says | Run |
| --- | --- |
| "Enhance this", "make it look better", "redesign it" (page or app that exists) | `06-audit/redesign-existing-ui/SKILL.md` |
| "Enhance this button, card, or form" (one component) | `06-audit/fix-ui-components/SKILL.md` |
| "Design a new page, screen, or app" | `02-styles/build-distinctive-ui/SKILL.md` |
| "It breaks on mobile", "it overflows" | `06-audit/fix-responsive-layout/SKILL.md` |
| "What do you think of this design?", "review it" (no changes) | `01-foundations/score-ui-design/SKILL.md` |
| "Check my UI code" (no changes) | `06-audit/lint-ui-code/SKILL.md` |
| "Add animation", "make it feel smoother" | `04-motion/polish-component-motion/SKILL.md` for one component, `04-motion/find-missing-animations/SKILL.md` for a whole app |
| "Make it match this image" | `05-image-to-code/build-ui-from-images/SKILL.md` |
| "Create a brand look, colours, and type" | `01-foundations/build-visual-identity/SKILL.md` |

- If the user names a skill, as in `/design-suite redesign-existing-ui fix my dashboard`, run that one.
- If nothing here fits, use the full tables below.
- If two rows still fit, choose the one that changes less and say so.

The folder numbers, 01 to 06, only group the skills by topic. They are not steps, and a request never runs all six.

### 01 Foundations: decide and set up

| I want to | Load |
| --- | --- |
| Score a design and list its biggest problems | `01-foundations/score-ui-design/SKILL.md` |
| Create a visual identity and tokens for a product | `01-foundations/build-visual-identity/SKILL.md` |
| Pick a UI library for a specific need | `01-foundations/choose-ui-library/SKILL.md` |
| Export the design as a `DESIGN.md` spec | `01-foundations/export-design-md/SKILL.md` |
| Build several versions of a UI piece to compare | `01-foundations/prototype-ui-variants/SKILL.md` |

### 02 Styles: build a page in a chosen look

| I want to | Load |
| --- | --- |
| Build a page, app screen, or desktop view that does not look machine-made | `02-styles/build-distinctive-ui/SKILL.md` |
| Structure a landing page as Attention, Interest, Desire, Action | `02-styles/structure-landing-page/SKILL.md` |
| Dark glass, premium agency look | `02-styles/glass-agency-style/SKILL.md` |
| Clean, warm, minimal look | `02-styles/minimalist-style/SKILL.md` |
| Raw industrial or terminal look | `02-styles/brutalist-style/SKILL.md` |

### 03 Brand: borrow or define a brand look

| I want to | Load |
| --- | --- |
| Write image prompts for a brand moodboard | `03-brand/write-moodboard-prompts/SKILL.md` |

### 04 Motion: add, plan, and review animation

| I want to | Load |
| --- | --- |
| Find the right name for an animation | `04-motion/find-animation-term/SKILL.md` |
| Find places that need animation and have none | `04-motion/find-missing-animations/SKILL.md` |
| Survey existing animation and write a refactor plan | `04-motion/plan-animation-refactor/SKILL.md` |
| Polish the motion of one component | `04-motion/polish-component-motion/SKILL.md` |
| Apply Apple-style physical motion | `04-motion/apply-apple-motion/SKILL.md` |
| Approve or block the animation in a pull request | `04-motion/review-animation-code/SKILL.md` |

### 05 Image to code: design with generated images first

| I want to | Load |
| --- | --- |
| Write image prompts for desktop page sections | `05-image-to-code/write-web-page-prompts/SKILL.md` |
| Write image prompts for phone, tablet, or desktop app screens | `05-image-to-code/write-app-screen-prompts/SKILL.md` |
| Turn a design image into matching code | `05-image-to-code/build-ui-from-images/SKILL.md` |

### 06 Audit: check and fix what is built

| I want to | Load |
| --- | --- |
| Check a built page at 320, 375, 425, 768, 1024, 1440 | `06-audit/check-responsive-screenshots/SKILL.md` |
| Fix a layout that breaks at any of those six widths | `06-audit/fix-responsive-layout/SKILL.md` |
| Lint UI code and get file and line findings | `06-audit/lint-ui-code/SKILL.md` |
| Audit one component and get corrected code | `06-audit/fix-ui-components/SKILL.md` |
| Upgrade an existing UI that looks generic | `06-audit/redesign-existing-ui/SKILL.md` |
| Force complete code output with no placeholders | `06-audit/output-complete-code/SKILL.md` |
| Run the original v1 taste workflow | `06-audit/build-with-old-design-v1/SKILL.md` |

### Foundations

The house defaults. `references/README.md` says which of them each skill must read and when to add the others.

| Topic | Load |
| --- | --- |
| The five anti-slop fixes for any design: hierarchy, simple layout, typography, removal, brand consistency | `references/foundations/anti-slop-core-rules.md` |
| Every default token in one copy-ready block | `references/foundations/design-tokens-sheet.md` |
| Visual hierarchy, spacing, grid, flex and grid use, breakpoints, the six check widths | `references/foundations/layout-and-spacing-system.md` |
| Type scale, fluid `clamp()` sizes, weights, line height, line clamping | `references/foundations/type-system.md` |
| CSS units: when to use `rem`, `%`, `px`, `vw`, and `em` | `references/foundations/css-units.md` |
| Colour ramps, semantic roles, dark theme, contrast proof | `references/foundations/colour-system.md` |
| Border radius, borders, shadows, elevation, overlays, focus rings | `references/foundations/surface-and-depth-system.md` |
| Icon sizes and rules, image ratios, formats, alt text | `references/foundations/icon-and-image-system.md` |
| Component anatomy, sizes, states, and native equivalents | `references/foundations/component-specs.md` |
| Duration and easing tokens, what to animate, reduced motion | `references/foundations/motion-basics.md` |
| Headlines, buttons, errors, empty states | `references/foundations/ux-copy-guide.md` |
| The twelve accessibility requirements on one page | `references/foundations/accessibility-baseline.md` |
| Translating all of the above to iOS, Android, desktop apps, and business systems | `references/foundations/platform-adaptation.md` |
| The same tokens written in CSS, SwiftUI, Compose, Flutter, and XAML | `references/foundations/platform-code-examples.md` |
| Motion mapped to each platform's animation API | `references/motion/motion-across-platforms.md` |

### By platform

The suite applies to web, mobile, desktop, and business systems. State the target first, then add the matching stack file.

| Target | Also load |
| --- | --- |
| Web (HTML, React, Vue, Svelte, Astro, Next.js) | The matching file in `references/ui-design/stacks/` |
| iOS, iPadOS, macOS | `references/ui-design/stacks/swiftui.md` and `references/motion/apple-guidelines.md` |
| Android | `references/ui-design/stacks/jetpack-compose.md` |
| Flutter, React Native | `references/ui-design/stacks/flutter.md`, `references/ui-design/stacks/react-native.md` |
| Windows desktop | `references/ui-design/stacks/winui.md`, `references/ui-design/stacks/wpf.md` |
| Cross-platform desktop | `references/ui-design/stacks/avalonia.md`, `references/ui-design/stacks/javafx.md` |
| Admin, point of sale, kiosk, internal tools | `references/foundations/platform-adaptation.md`, Section 9 |

Every sub-skill starts with Step 0, which names the target platform and loads the adaptation file. Two skills stay web-specific by nature: `structure-landing-page` and `write-web-page-prompts`. `build-with-old-design-v1` is web only and kept for compatibility. For app screens use `build-distinctive-ui`, `build-visual-identity`, and `write-app-screen-prompts`.

### Ready-made looks

| I want | Load |
| --- | --- |
| The look of a specific company (74 presets) | The matching `-style` skill, such as `apple-style`. Installed separately |
| A named style with fixed tokens (15 packs) | `references/styles/token-packs/` |
| The broad catalogue of 84 styles | `references/ui-design/tokens/styles.md` |

### Related skills outside this suite

These install separately, for example with `sauron add frontend/audit-accessibility`. Use one only when it is installed. Otherwise continue with this suite and tell the user which skill would help.

| I want to | Skill |
| --- | --- |
| Audit and fix accessibility to WCAG 2.2 AA | `frontend/audit-accessibility` |
| Engineer forms and validation | `frontend/form-validation-guide` |
| Support multiple languages and right-to-left layouts | `frontend/translation-guide` |
| Apply general UI and UX writing principles | `frontend/ui-ux-guide` |
| Plan a three-tier token system | `frontend/design-token-guide` |
| Set up visual regression tests | `quality/set-up-visual-tests` |

### Lane Map

Several skills audit or review. They differ by scope and by whether they change code. Use this table when a request could fit more than one.

| Request shape | Scope | Changes code | Skill |
| --- | --- | --- | --- |
| Prove the layout holds at six widths | Built page | No | `check-responsive-screenshots` |
| Repair layout defects until all six widths pass | Built page and its code | Yes, layout only | `fix-responsive-layout` |
| Score a design against heuristics and name the top issues | Surface | No | `score-ui-design` |
| Line-level findings with rule IDs | Named files | No | `lint-ui-code` |
| Audit one component and return corrected code | Component | Yes | `fix-ui-components` |
| Existing UI looks generic, upgrade the visuals | Codebase | Yes | `redesign-existing-ui` |
| Rewrite one component's motion to the craft bar | Component | Yes | `polish-component-motion` |
| Find places that lack motion and need it | Codebase | No | `find-missing-animations` |
| Survey existing motion and write refactor plans | Codebase | No, writes plans | `plan-animation-refactor` |
| Approve or block the motion in a diff | Pull request | No | `review-animation-code` |

### Default order for a new page or screen

1. State the target platform and read the references that `references/README.md` requires for the skill.
2. Pick a look: a brand preset, a token pack, or a 02 Styles skill.
3. Build with `build-distinctive-ui` or the chosen style skill.
4. Run `lint-ui-code` on the files.
5. Run `check-responsive-screenshots` on the served page. If it fails, run `fix-responsive-layout`.
6. Run the checklist in `references/foundations/anti-slop-core-rules.md` on the rendered result and fix every failure.
7. Report what was verified and what was not.

## 3. Execution Workflow

### Step 1: Pick One Skill

- **Action:** Match the request to "Start here", then to the full tables. Name the target platform.
- **Input:** The user's request and the project's files.
- **Stop Condition:** Ask one question when two choices would give clearly different results, such as a review against a redesign.
- **Validation:** Exactly one main skill chosen, and its file exists.

### Step 2: Say What Will Be Used

- **Action:** Before any other work, tell the user in one line: `Using redesign-existing-ui, because the page exists and you asked to enhance it.`
- **Input:** The skill from Step 1.
- **Stop Condition:** None. Continue without waiting. The user can redirect.
- **Validation:** The skill name appears in the reply before the first edit.

### Step 3: Read the Skill and Its References

- **Action:** Open the skill file. Then open `references/README.md`, find the skill's row, and read every required file. Add the extra files whose situation applies.
- **Input:** The skill file and the reference map.
- **Stop Condition:** Write or judge nothing while a required file is unread. If one is missing, tell the user and continue with the rest.
- **Validation:** Every required file was opened in this task, not recalled from memory.

### Step 4: Do the Work

- **Action:** Follow the skill's own steps from start to finish. When its work needs a second skill, such as `check-responsive-screenshots` after a build, name that one too and read its row.
- **Input:** The skill's workflow.
- **Stop Condition:** The skill's own stop conditions.
- **Validation:** The skill's validation gate passes.

### Step 5: Report

- **Action:** End with the block in Section 4.
- **Input:** The files opened during the task.
- **Stop Condition:** Never list a file that was not opened.
- **Validation:** Every required file appears under "References read" or "Not read".

## 4. Output Specification

```text
Skill used: redesign-existing-ui
Why: the page exists and the request was to enhance it
References read: anti-slop-core-rules, layout-and-spacing-system, type-system, colour-system
Not read: none
Checked: six widths, contrast
Not checked: real devices
```

## 5. Validation Gate

- [ ] One main skill chosen and named before the first edit.
- [ ] Every required reference in `references/README.md` opened, or reported as not read.
- [ ] The report lists only files that were opened.
- [ ] The router wrote no design code of its own. The chosen skill did the work.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Editing a design without naming a skill or opening its references.
- **Over-execution threshold:** Loading every reference, or running all six groups for one request.
- **Calibration default:** One skill and its row in the reference map. A one-line CSS fix needs neither.

## 10. Examples

**Input:** "Enhance the design of my dashboard."
**Output:** `Using redesign-existing-ui, because the dashboard exists and you asked to enhance it.` The agent reads the required references, makes the changes, and ends with the Section 4 block.

**Input:** "Build a landing page for a developer tool."
**Output:** `Using build-distinctive-ui, because this is a new page.` For a page built around a sales structure, `structure-landing-page` instead.
