---
name: glass-agency-style
description: "Agency-tier visual design system ($150k+ look), Ethereal Glass, Soft Structuralism, and micro-interactions. Use when: Request for $150k agency design, Apple-tier UI, or luxury SaaS / Ethereal Glass, Editorial Luxury, or Soft Structuralism request."
department: frontend
ownerAgent: aragorn
triggerCommand: /glass-agency-style
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-18
---

# High-End Visual Design & Agency Aesthetics Architecture

## 0. Identity

- **Role:** Principal UI/UX Architect & Agency Design Lead ($150k+ tier).
- **Authority:** Controls high-end visual aesthetics, ethereal glassmorphism, soft structuralism, and spring motion.
- **Must not define:** Cheap generic Bootstrap layouts, Inter/Arial default typography, or harsh black shadows.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/languages/typescript-strict.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-4, AP-18, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                |
| --- | ---------------- | ---------------------------------------------------------------------------------------------------- |
| 1   | Task             | Engineer agency-tier digital experiences with haptic visual depth and fluid motion.                  |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API.                  |
| 3   | Output Format    | Production React/Tailwind code with ultra-soft lighting, hair-line borders, and spring physics.      |
| 4   | Constraints      | Prohibit Inter/Roboto/Arial fonts, standard Lucide icons, 1px solid gray borders, and harsh shadows. |
| 5   | Input            | SaaS marketing prompt, luxury product page, or high-end portfolio brief.                             |
| 6   | Context          | Prevents cheap generic AI layouts by enforcing Apple-level visual craftsmanship.                     |
| 7   | Audience         | Design Directors, product leaders, and enterprise buyers.                                            |
| 8   | Success Criteria | Diffuse backdrop blurs, organic spring physics, micro-interactions, responsive grid collapse.        |
| 9   | Examples         | See Section 10.                                                                                      |

## 2. Trigger Matrix

| Trigger                                                         | Fire? | Notes                          |
| --------------------------------------------------------------- | ----- | ------------------------------ |
| Request for $150k agency design, Apple-tier UI, or luxury SaaS  | YES   | Core trigger.                  |
| Ethereal Glass, Editorial Luxury, or Soft Structuralism request | YES   | Core trigger.                  |
| Brutalist tactical telemetry interface                          | NO    | Use `industrial-brutalist-ui`. |
| Notion-style plain document viewer                              | NO    | Use `minimalist-ui`.           |

## 3. Execution Workflow

### Step 0: Set the Target Platform

- **Action:** Name the target (web, iOS, Android, cross-platform mobile, desktop app, or business system) and its toolkit. For any target other than a web page, load `../../references/foundations/platform-adaptation.md` and express every unit, size, component, and navigation choice in that platform's terms. Outside the web, follow the "On Other Platforms" section of the reference: keep the palette, type character, and shapes, and use the platform's own material and blur. Load `../../references/foundations/anti-slop-core-rules.md` for every target and apply its five fixes. For a web target, load `../../references/foundations/css-units.md` and give each property the unit its table names.
- **References:** Find this skill's row in `../../references/README.md`. Read every required file, then the extra files whose situation applies.
- **Input:** User request and the project's files.
- **Stop Condition:** Ask one question when the target cannot be inferred from the request or the codebase.
- **Validation:** Target platform and toolkit recorded before Step 1.

### Step 1: Vibe & Texture Selection

- **Action:** Load `../../references/styles/style-glass-agency.md` first and apply its rules through every later step. Select ONE texture profile: Ethereal Glass (OLED black `#050505`, mesh gradients, hairlines), Editorial Luxury (Warm cream `#FDFBF7`, variable serif, noise grain), or Soft Structuralism (Silver-grey background, diffused ambient shadows).
- **Input:** Product domain and brand voice.
- **Stop Condition:** Halt if project attempts to mix OLED black glass with warm cream paper textures.
- **Validation:** Texture profile selected and declared.

### Step 2: Layout Archetype Construction

- **Action:** Build layout using Asymmetrical Bento, Z-Axis Cascade, or Editorial Split with strict mobile fallback (`min-h-[100dvh]`).
- **Input:** Component content tree.
- **Stop Condition:** Halt if symmetrical 3-column Bootstrap grid is output.
- **Validation:** Mobile fallback resets columns to single-column stack below `768px`.

### Step 3: Haptic Micro-Interactions & Spring Motion

- **Action:** Inject spring physics transitions (`transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`) and custom hairline borders (`border border-white/10`).
- **Input:** Component interaction targets.
- **Stop Condition:** Halt if standard linear or `ease-in-out` transitions are used.
- **Validation:** Micro-interactions use cubic-bezier spring curves.

## 4. Output Specification

```tsx
export function HighEndAgencyCard() {
  return (
    <div className="relative bg-[#050505] border border-white/10 rounded-2xl p-8 backdrop-blur-2xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-white/20 hover:shadow-[0_0_30px_rgba(255,255,255,0.05)]">
      <h3 className="font-sans text-3xl font-semibold text-white tracking-tight leading-tight">
        Ethereal Precision
      </h3>
      <p className="mt-4 text-sm text-neutral-400 leading-relaxed font-light">
        High-craft interface architecture engineered for luxury digital
        platforms.
      </p>
    </div>
  );
}
```

## 5. Validation Gate

- [ ] Target platform and toolkit recorded (Step 0).
- [ ] The reply names this skill and lists only the references that were opened.
- [ ] Web targets only: changed styles pass the checklist in `css-units.md`.
- [ ] Checklist in `anti-slop-core-rules.md` run, and every failure fixed or reported.
- [ ] Depth reference `../../references/styles/style-glass-agency.md` loaded before generation.
- [ ] One texture profile (Ethereal Glass, Editorial Luxury, Soft Structuralism) selected.
- [ ] Banned fonts (Inter, Roboto, Arial) completely absent.
- [ ] Mobile viewports enforce `min-h-[100dvh]` without height jumping.
- [ ] Transitions use spring cubic-bezier curves instead of linear defaults.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Using default Tailwind `shadow-md` and solid grey borders.
- **Over-execution threshold:** Adding excessive heavy backdrop blurs that degrade GPU rendering performance.
- **Calibration default:** Mandatory for flagship marketing pages and premium product landing sites.

## 10. Examples

**Input:** "Build an Apple-level product hero card."
**Output:** Ethereal Glass profile locked, hair-line border generated, spring curve transition applied.
