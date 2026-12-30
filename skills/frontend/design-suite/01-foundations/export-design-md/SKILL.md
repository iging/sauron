---
name: export-design-md
description: "Google Stitch design system integration protocol and DESIGN.md specification exporter. Use when: Request for Google Stitch integration or DESIGN.md export / Standardization of design system tokens across repository."
department: frontend
ownerAgent: aragorn
triggerCommand: /export-design-md
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-18
---

# Stitch Design Taste & System Exporter Protocol

## 0. Identity

- **Role:** Google Stitch Design System Lead & Specification Architect.
- **Authority:** Enforces Google Stitch layout guidelines and exports structured `DESIGN.md` design system files.
- **Must not define:** Direct backend database migrations or API endpoints.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/languages/typescript-strict.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-4, AP-18, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                              |
| --- | ---------------- | -------------------------------------------------------------------------------------------------- |
| 1   | Task             | Enforce Google Stitch UI rules and export normative `DESIGN.md` specification files.               |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API.                |
| 3   | Output Format    | `DESIGN.md` specification file and Stitch-compliant HTML/Tailwind frontend code.                   |
| 4   | Constraints      | Must produce standalone `DESIGN.md` file before or alongside component implementation.             |
| 5   | Input            | User project requirements or design system specification request.                                  |
| 6   | Context          | Prevents uncoordinated design tokens across team environments by standardizing spec files.         |
| 7   | Audience         | Google Stitch users, design system architects, and frontend developers.                            |
| 8   | Success Criteria | Valid `DESIGN.md` output containing tokens, spacing scales, font hierarchies, and component rules. |
| 9   | Examples         | See Section 10.                                                                                    |

## 2. Trigger Matrix

| Trigger                                                   | Fire? | Notes         |
| --------------------------------------------------------- | ----- | ------------- |
| Request for Google Stitch integration or DESIGN.md export | YES   | Core trigger. |
| Standardization of design system tokens across repository | YES   | Core trigger. |
| One-off CSS animation tweak                               | NO    | Out of scope. |
| SQL table schema design                                   | NO    | Out of scope. |

## 3. Execution Workflow

### Step 0: Set the Target Platform

- **Action:** Name the target (web, iOS, Android, cross-platform mobile, desktop app, or business system) and its toolkit. For any target other than a web page, load `../../references/foundations/platform-adaptation.md` and express every unit, size, component, and navigation choice in that platform's terms. Record the target platform, its units, and its size classes in the exported spec. Load `../../references/foundations/anti-slop-core-rules.md` for every target and judge the design against its five fixes.
- **References:** Find this skill's row in `../../references/README.md`. Read every required file, then the extra files whose situation applies.
- **Input:** User request and the project's files.
- **Stop Condition:** Ask one question when the target cannot be inferred from the request or the codebase.
- **Validation:** Target platform and toolkit recorded before Step 1.

### Step 1: Design System Token Definition

- **Action:** Define visual tokens including background canvas, surface cards, primary accent, typography pairings, and spacing scale.
- **Input:** User visual requirements or prompt.
- **Stop Condition:** Halt if font selection defaults to unstyled browser fallbacks.
- **Validation:** Design token definitions compiled into structured key-value pairs.

### Step 2: DESIGN.md Specification Export

- **Action:** Generate normative `DESIGN.md` markdown file adhering to Google Stitch standard format.
- **Input:** Compiled design tokens.
- **Stop Condition:** Halt if `DESIGN.md` lacks typography hierarchy or color contrast definitions.
- **Validation:** File written cleanly to project workspace.

### Step 3: Stitch Component Implementation

- **Action:** Implement component library matching rules defined in `DESIGN.md`.
- **Input:** Exported `DESIGN.md` file.
- **Stop Condition:** Halt if component styling diverges from exported tokens.
- **Validation:** Components compile cleanly with 100% token adherence.

## 4. Output Specification

```markdown
# DESIGN.md

## Visual Tokens

- Canvas: `#0a0a0c`
- Surface Card: `#121216`
- Primary Accent: `#3b82f6`
- Header Font: `Cabinet Grotesk`
- Body Font: `Geist`

## Component Standards

- Border Radius: `0.5rem` (`rounded-lg`)
- Section Vertical Padding: `6rem` (`py-24`)
- Headline Container Max Width: `max-w-5xl`
```

## 5. Validation Gate

- [ ] Target platform and toolkit recorded (Step 0).
- [ ] The reply names this skill and lists only the references that were opened.
- [ ] Checklist in `anti-slop-core-rules.md` run, and every failure fixed or reported.
- [ ] Normative `DESIGN.md` specification file exported.
- [ ] Color tokens specify hex codes for canvas, surfaces, text, and accents.
- [ ] Typography scale defines display, body, and monospace font pairings.
- [ ] Coded components strictly adhere to `DESIGN.md` parameters.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Outputting inline Tailwind code without exporting the `DESIGN.md` specification.
- **Over-execution threshold:** Over-engineering `DESIGN.md` with 50 pages of enterprise governance for a single button.
- **Calibration default:** Mandatory when Google Stitch workflows or project design system specs are requested.

## 10. Examples

**Input:** "Export a DESIGN.md spec for a dark mode B2B SaaS tool."
**Output:** Standardized `DESIGN.md` generated with tokens, typography scales, and Stitch layout rules.
