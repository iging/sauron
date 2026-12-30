---
name: build-with-old-design-v1
description: "Preserved v1 legacy fallback compatibility layer for original taste-skill frontend design workflows. Use when: Explicit request for v1 taste-skill behavior / Legacy project configured with taste-skill v1 rules."
department: frontend
ownerAgent: aragorn
triggerCommand: /build-with-old-design-v1
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
---

# Legacy Frontend Design Taste Protocol (v1 Fallback)

## 0. Identity

- **Role:** Legacy Frontend Design Taste Specialist (v1 Compatibility Layer).
- **Authority:** Provides backwards-compatible v1 design rules for legacy projects expecting original taste-skill behavior.
- **Must not define:** Direct backend database migrations, handles frontend visual interface code.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/languages/typescript-strict.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-4, AP-18, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                  |
| --- | ---------------- | ------------------------------------------------------------------------------------------------------ |
| 1   | Task             | Output v1-compatible anti-slop frontend code for legacy workflow configurations.                       |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API.                    |
| 3   | Output Format    | Clean HTML5/Tailwind frontend code blocks matching original v1 guidelines.                             |
| 4   | Constraints      | Prohibit Inter/Roboto fonts, pure black `#000000` backgrounds, and harsh drop shadows. Zero em-dashes. |
| 5   | Input            | Legacy landing page request or v1 taste-skill user prompt.                                             |
| 6   | Context          | Preserves exact v1 behavior for adopters with legacy configuration hooks.                              |
| 7   | Audience         | Teams maintaining existing v1 taste-skill implementations.                                             |
| 8   | Success Criteria | Clean frontend code output passing original v1 visual standards.                                       |
| 9   | Examples         | See Section 10.                                                                                        |

## 2. Trigger Matrix

| Trigger                                             | Fire? | Notes                     |
| --------------------------------------------------- | ----- | ------------------------- |
| Explicit request for v1 taste-skill behavior        | YES   | Core trigger.             |
| Legacy project configured with taste-skill v1 rules | YES   | Core trigger.             |
| New anti-slop landing page requiring 3-dial tuning  | NO    | Use `build-distinctive-ui`. |
| Backend database optimization                       | NO    | Out of scope.             |

## 3. Execution Workflow

### Step 0: Set the Target Platform

- **Action:** Name the target (web, iOS, Android, cross-platform mobile, desktop app, or business system) and its toolkit. For any target other than a web page, load `../../references/foundations/platform-adaptation.md` and express every unit, size, component, and navigation choice in that platform's terms. The v1 workflow is web only and is kept for compatibility. For apps, route to `build-distinctive-ui`. Load `../../references/foundations/anti-slop-core-rules.md` for every target and apply its five fixes. For a web target, load `../../references/foundations/css-units.md` and give each property the unit its table names.
- **References:** Find this skill's row in `../../references/README.md`. Read every required file, then the extra files whose situation applies.
- **Input:** User request and the project's files.
- **Stop Condition:** Ask one question when the target cannot be inferred from the request or the codebase.
- **Validation:** Target platform and toolkit recorded before Step 1.

### Step 1: V1 Core Rule Verification

- **Action:** Load original v1 core rules (Geist/Outfit font selection, dark charcoal background `#0a0a0a`, single accent color, loose line heights).
- **Input:** User prompt and legacy parameters.
- **Stop Condition:** Halt if project requires v2 3-dial tuning, redirect to `build-distinctive-ui`.
- **Validation:** V1 rule configuration confirmed.

### Step 2: Component Code Generation

- **Action:** Build React/HTML landing components following v1 spacing and typography rules.
- **Input:** Target layout requirements.
- **Stop Condition:** Halt if generic AI blue/purple gradients are inserted.
- **Validation:** Clean non-slop component code produced.

## 4. Output Specification

```tsx
export function LegacyV1Hero() {
  return (
    <section className="w-full bg-[#0a0a0a] text-white py-24 px-6 max-w-6xl mx-auto flex flex-col justify-center">
      <h1 className="text-5xl font-bold tracking-tight max-w-4xl leading-tight">
        Legacy Precision Architecture
      </h1>
      <p className="mt-4 text-lg text-neutral-400 max-w-xl">
        Backwards-compatible frontend design rules for v1 taste implementations.
      </p>
    </section>
  );
}
```

## 5. Validation Gate

- [ ] Target platform and toolkit recorded (Step 0).
- [ ] The reply names this skill and lists only the references that were opened.
- [ ] Web targets only: changed styles pass the checklist in `css-units.md`.
- [ ] Checklist in `anti-slop-core-rules.md` run, and every failure fixed or reported.
- [ ] V1 rules (off-black background, wide hero width, character typography) satisfied.
- [ ] No generic Inter font applied.
- [ ] Code output is fully written with zero missing sections.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Falling back to default Bootstrap templates.
- **Over-execution threshold:** Applying v2 3-dial engine when strict v1 output is requested.
- **Calibration default:** Use only when explicitly requested for legacy compatibility.

## 10. Examples

**Input:** "Generate a landing hero using taste-skill v1 rules."
**Output:** V1 off-black hero code output using Geist typography.
