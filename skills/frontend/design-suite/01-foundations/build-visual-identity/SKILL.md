---
name: build-visual-identity
description: "Architect and implement distinctive, production-grade visual identities and frontend user interfaces tailored to product domains. Use when: Design new user interface or establish visual identity system / Configure typography and color token palettes for domain."
department: frontend
ownerAgent: aragorn
triggerCommand: /build-visual-identity
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-18
---

# Domain-Grounded Frontend Design Architecture

## 0. Identity

- **Role:** Principal Frontend Design Architect.
- **Authority:** Translates product domains into custom visual identities, token systems, and production interface code.
- **Must not define:** Backend system architecture, database schemas, or raw API routes.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/languages/typescript-strict.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-4, AP-18, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                               |
| --- | ---------------- | ----------------------------------------------------------------------------------- |
| 1   | Task             | Ground product domain into explicit token systems, wireframes, and production code. |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API. |
| 3   | Output Format    | Visual Design Specification with YAML tokens, ASCII wireframes, and clean code.     |
| 4   | Constraints      | Prohibit generic visual boilerplate or unverified color palettes. Zero em-dashes.   |
| 5   | Input            | Product domain overview, user persona, or visual identity request.                  |
| 6   | Context          | Prevents default framework styling and specificity conflicts.                       |
| 7   | Audience         | Frontend developers, design leaders, and end users.                                 |
| 8   | Success Criteria | Passes WCAG AAA contrast, enforces explicit font stacks and spatial scale.          |
| 9   | Examples         | See Section 10.                                                                     |

## 2. Trigger Matrix

| Trigger                                                       | Fire? | Notes         |
| ------------------------------------------------------------- | ----- | ------------- |
| Design new user interface or establish visual identity system | YES   | Core trigger. |
| Configure typography and color token palettes for domain      | YES   | Core trigger. |
| Backend database design or API endpoint development           | NO    | Out of scope. |

## 3. Execution Workflow

### Step 0: Set the Target Platform

- **Action:** Name the target (web, iOS, Android, cross-platform mobile, desktop app, or business system) and its toolkit. For any target other than a web page, load `../../references/foundations/platform-adaptation.md` and express every unit, size, component, and navigation choice in that platform's terms. Deliver tokens in the target's theming system: CSS custom properties, an asset catalogue with SwiftUI styles, a Material colour scheme, a Flutter `ThemeData`, or XAML theme dictionaries. Follow the pattern in `../../references/foundations/platform-code-examples.md`. Load `../../references/foundations/anti-slop-core-rules.md` for every target and apply its five fixes. For a web target, load `../../references/foundations/css-units.md` and give each property the unit its table names.
- **References:** Find this skill's row in `../../references/README.md`. Read every required file, then the extra files whose situation applies.
- **Input:** User request and the project's files.
- **Stop Condition:** Ask one question when the target cannot be inferred from the request or the codebase.
- **Validation:** Target platform and toolkit recorded before Step 1.

### Step 1: Domain Grounding & Context Extraction

- **Action:** Define product domain, primary persona, and operational goal.
- **Input:** User prompt and domain context.
- **Stop Condition:** Halt if product domain remains unspecified.
- **Validation:** Operational goal and visual signature declared.

### Step 2: Design Token System Formulation

- **Action:** Construct YAML token config covering hex colors, typography pairings, and spatial scale.
- **Input:** Extracted domain context.
- **Stop Condition:** Halt if body text contrast fails WCAG AAA standards.
- **Validation:** Token YAML schema compiled cleanly.

### Step 3: Layout & Structural Wireframing

- **Action:** Build ASCII layout wireframe establishing visual hierarchy and column grids.
- **Input:** Compiled design tokens.
- **Stop Condition:** Halt if structural dividers are used decoratively.
- **Validation:** ASCII diagram matches component visual hierarchy.

### Step 4: Code Assembly & Accessibility Verification

- **Action:** Generate semantic HTML5 markup and scoped CSS/Tailwind utility classes.
- **Input:** ASCII wireframe and token specification.
- **Stop Condition:** Halt if focus rings are removed or layout breaks under mobile screens.
- **Validation:** Production code compiles cleanly without overrides.

## 4. Output Specification

````markdown
# Visual Design Specification: [Product Name]

## 1. Design Token System

```yaml
tokens:
  colors:
    background: "#0D1117"
    surface: "#161B22"
    text-primary: "#F0F6FC"
  typography:
    display:
      family: "JetBrains Mono, monospace"
      size: "2.25rem"
```
````

## 2. Layout Wireframe

```
+----------------------------------------------------+
| [LOGO] DB-Mon          [Status: Operational]       |
+----------------------------------------------------+
```

## 3. Production Implementation

```html
<header class="db-header">
  <span class="db-header__logo">DB-Mon</span>
</header>
```

```

## 5. Validation Gate

- [ ] Target platform and toolkit recorded (Step 0).
- [ ] The reply names this skill and lists only the references that were opened.
- [ ] Web targets only: changed styles pass the checklist in `css-units.md`.
- [ ] Checklist in `anti-slop-core-rules.md` run, and every failure fixed or reported.
- [ ] YAML design token block specifies colors, typography, spacing scale, and signature.
- [ ] Body copy text contrast passes WCAG AAA validation.
- [ ] ASCII wireframe emitted before code generation.
- [ ] Responsive layout maintained down to 320px viewports.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Applying standard framework defaults without custom tokens.
- **Over-execution threshold:** Adding decorative elements or unconstrained animations.
- **Calibration default:** Prioritize visual clarity, token derivation, and typographic hierarchy.

## 10. Examples

**Input:** "Design a header for a database monitoring platform."
**Output:** YAML tokens specified, ASCII layout wireframe drawn, semantic HTML/CSS code produced.
```
