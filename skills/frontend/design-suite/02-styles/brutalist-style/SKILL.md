---
name: brutalist-style
description: "Industrial brutalism, Swiss typographic print, tactical telemetry, CRT scanlines, and mechanical UI. Use when: Request for brutalist, Swiss print, or tactical telemetry UI / Data-dense terminal dashboard or security command center."
department: frontend
ownerAgent: aragorn
triggerCommand: /brutalist-style
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-18
---

# Industrial Brutalism & Tactical Telemetry Architecture

## 0. Identity

- **Role:** Industrial Brutalism & Tactical Telemetry Engineering Lead.
- **Authority:** Directs Swiss print typography, military terminal HUDs, and mechanical UI systems.
- **Must not define:** Soft pastel consumer themes, gentle glassmorphism, or rounded pill buttons.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/languages/typescript-strict.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-4, AP-18, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                       |
| --- | ---------------- | ------------------------------------------------------------------------------------------- |
| 1   | Task             | Construct raw mechanical UI fusing Swiss typographic print and tactical terminal HUDs.      |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API.         |
| 3   | Output Format    | Rigid HTML/Tailwind templates with high contrast grids and telemetry labels.                |
| 4   | Constraints      | Commit to ONE archetype per project. Rigid visible grid lines. Zero rounded corners.        |
| 5   | Input            | Telemetry dashboard request, developer tool landing, or brutalist portfolio prompt.         |
| 6   | Context          | Prevents rounded consumer UI defaults by enforcing industrial mechanical precision.         |
| 7   | Audience         | Systems developers, security teams, and brutalist web enthusiasts.                          |
| 8   | Success Criteria | Rigid grid lines, extreme macro/micro type contrast, zero rounded corners (`rounded-none`). |
| 9   | Examples         | See Section 10.                                                                             |

## 2. Trigger Matrix

| Trigger                                                      | Fire? | Notes                         |
| ------------------------------------------------------------ | ----- | ----------------------------- |
| Request for brutalist, Swiss print, or tactical telemetry UI | YES   | Core trigger.                 |
| Data-dense terminal dashboard or security command center     | YES   | Core trigger.                 |
| Soft consumer health app                                     | NO    | Use `high-end-visual-design`. |
| Notion-style minimal document editor                         | NO    | Use `minimalist-ui`.          |

## 3. Execution Workflow

### Step 0: Set the Target Platform

- **Action:** Name the target (web, iOS, Android, cross-platform mobile, desktop app, or business system) and its toolkit. For any target other than a web page, load `../../references/foundations/platform-adaptation.md` and express every unit, size, component, and navigation choice in that platform's terms. Outside the web, follow the "On Other Platforms" section of the reference: keep the grid, type, and two-colour discipline, and keep task text at the platform's readable size. Load `../../references/foundations/anti-slop-core-rules.md` for every target and apply its five fixes. For a web target, load `../../references/foundations/css-units.md` and give each property the unit its table names.
- **References:** Find this skill's row in `../../references/README.md`. Read every required file, then the extra files whose situation applies.
- **Input:** User request and the project's files.
- **Stop Condition:** Ask one question when the target cannot be inferred from the request or the codebase.
- **Validation:** Target platform and toolkit recorded before Step 1.

### Step 1: Archetype Commitment

- **Action:** Load `../../references/styles/style-brutalist.md` first and apply its rules through every later step. Select Archetype 1 (Swiss Print: light mode, newsprint substrate, red accent) OR Archetype 2 (Tactical Telemetry: OLED black, phosphor glow, monospace).
- **Input:** User prompt and domain context.
- **Stop Condition:** Halt if project attempts to mix light Swiss print with dark CRT scanlines simultaneously.
- **Validation:** Single visual archetype selected and recorded.

### Step 2: Typographic Architecture Setup

- **Action:** Set Macro-Typography (Neue Haas Grotesk, Monument Extended) with tight leading (`0.85`), tracking (`-0.04em`), uppercase. Set Micro-Typography (JetBrains Mono) fixed at `11px`.
- **Input:** Selected archetype.
- **Stop Condition:** Halt if default Inter sans-serif is used for display headers.
- **Validation:** Macro and micro typography CSS rules explicitly bound.

### Step 3: Rigid Grid & Telemetry Component Assembly

- **Action:** Construct grid with 1px visible borders (`border border-neutral-800`), crosshairs (`+`), and uppercase telemetry metadata.
- **Input:** Visual component specifications.
- **Stop Condition:** Halt if rounded corners (`rounded-lg`, `rounded-full`) are applied.
- **Validation:** Grid exhibits strict 0px border radius across containers.

## 4. Output Specification

```tsx
export function TacticalTelemetryCard() {
  return (
    <div className="bg-black text-white border border-neutral-800 rounded-none p-4 font-mono">
      <div className="flex justify-between items-center border-b border-neutral-800 pb-2 mb-4 text-[10px] tracking-widest text-neutral-500 uppercase">
        <span>SYS.LOC // 0x4F91</span>
        <span>STATUS: ACTIVE</span>
      </div>
      <h2 className="font-sans font-black text-4xl uppercase tracking-tighter leading-none mb-2">
        TELEMETRY FEED
      </h2>
      <p className="text-xs text-neutral-400 leading-relaxed font-mono">
        [DATA STREAM ENCRYPTED] 1024-BIT BITMAP RENDERING INITIALIZED.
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
- [ ] Depth reference `../../references/styles/style-brutalist.md` loaded before generation.
- [ ] Single archetype (Swiss Print or Tactical Telemetry) committed.
- [ ] Rounded container corners completely banned (`rounded-none` enforced).
- [ ] Extreme typographic scale contrast applied.
- [ ] Rigid visible structural grid lines present.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Adding a single monospace label to a standard rounded card.
- **Over-execution threshold:** Making text unreadable through excessive screen noise.
- **Calibration default:** Mandatory for brutalist and tactical terminal interfaces.

## 10. Examples

**Input:** "Create an industrial brutalist telemetry module."
**Output:** Tactical archetype locked, monospaced metadata output, 0px border radius enforced.
