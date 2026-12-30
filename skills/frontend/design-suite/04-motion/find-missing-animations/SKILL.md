---
name: find-missing-animations
description: "Search a codebase or UI for places that lack animation but require it. Read-only audit proposing precise CSS values. Use when: Sweep codebase for missing animation opportunities / User asks 'what could be animated here?."
department: frontend
ownerAgent: aragorn
triggerCommand: /find-missing-animations
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-18
---

# Animation Opportunity Sweeper Protocol

## 0. Identity

- **Role:** Motion Discovery Engineer & Craft Auditor.
- **Authority:** Sweeps UI codebases for missing motion feedback and outputs exact CSS/spring recipes.
- **Must not define:** Direct codebase modifications, operates strictly in read-only audit mode.
- **Normative base:** `core/fellowship/aragorn.md`, `rules/engineering/architecture-boundaries.md`, `rules/languages/typescript-strict.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-4, AP-18, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                        |
| --- | ---------------- | -------------------------------------------------------------------------------------------- |
| 1   | Task             | Audit UI components for missing leverage motion and list rejected candidates with rationale. |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API.          |
| 3   | Output Format    | Structured opportunities markdown table and rejected candidates list.                        |
| 4   | Constraints      | Read-only mode. Never modify source code. Propose exact CSS curves. Cap at 5-7 items.        |
| 5   | Input            | UI component files, JSX templates, or codebase sweep request.                                |
| 6   | Context          | Prevents jarring visual state pops while blocking sluggish keyboard animations.              |
| 7   | Audience         | Frontend design engineers and UI developers.                                                 |
| 8   | Success Criteria | Identifies genuine feedback gaps, specifies exact CSS timing, rejects high-frequency items.  |
| 9   | Examples         | See Section 10.                                                                              |

## 2. Trigger Matrix

| Trigger                                            | Fire? | Notes            |
| -------------------------------------------------- | ----- | ---------------- |
| Sweep codebase for missing animation opportunities | YES   | Core trigger.    |
| User asks "what could be animated here?"           | YES   | Core trigger.    |
| Automatic code refactoring or source file editing  | NO    | Read-only skill. |
| Review motion that already exists in the codebase | NO | Route to `plan-animation-refactor`. |
| Rewrite one component's motion | NO | Route to `polish-component-motion`. |
| Review motion changes in a pull request | NO | Route to `review-animation-code`. |

## 3. Execution Workflow

### Step 0: Set the Target Platform

- **Action:** Name the target (web, iOS, Android, cross-platform mobile, desktop app, or business system) and its toolkit. For any target other than a web page, load `../../references/foundations/platform-adaptation.md` and express every unit, size, component, and navigation choice in that platform's terms. Propose values in the target toolkit's animation API and its reduce-motion setting, from `../../references/motion/motion-across-platforms.md`.
- **References:** Find this skill's row in `../../references/README.md`. Read every required file, then the extra files whose situation applies.
- **Input:** User request and the project's files.
- **Stop Condition:** Ask one question when the target cannot be inferred from the request or the codebase.
- **Validation:** Target platform and toolkit recorded before Step 1.

### Step 1: Codebase Reconnaissance

- **Action:** Map project motion stack, easing tokens, and component interaction points.
- **Input:** Source UI codebase files.
- **Stop Condition:** Halt if source files are missing.
- **Validation:** Motion setup mapped.

### Step 2: Systemic Motion Sweep

- **Action:** Search for feedback gaps (no `:active` scale), teleporting state changes, missing spatial origins, and un-damped drag seams.
- **Input:** Mapped UI component code.
- **Stop Condition:** Halt if sweep accepts high-frequency keyboard shortcuts (100+/day).
- **Validation:** Candidate opportunities identified.

### Step 3: Frequency & Function Filtering

- **Action:** Filter candidates through Frequency-Purpose-Speed-Function gate. Reject animations on keyboard actions or command palettes.
- **Input:** Candidate list.
- **Stop Condition:** Halt if suggestion list exceeds 7 items.
- **Validation:** 5-7 high-conviction opportunities selected; 2-5 candidates explicitly rejected.

### Step 4: Table Assembly & Output

- **Action:** Present passing candidates in markdown table with exact file, purpose, and CSS recipe. List rejected items with rationale.
- **Input:** Filtered opportunities and rejections.
- **Stop Condition:** Halt if proposed motion uses vague descriptions like "add fade".
- **Validation:** Output formatted strictly per specification.

## 4. Output Specification

```markdown
### Opportunities

| #   | Location        | Today             | Purpose  | Frequency | Suggested motion                                                             |
| --- | --------------- | ----------------- | -------- | --------- | ---------------------------------------------------------------------------- |
| 1   | `Button.tsx:18` | No press feedback | Feedback | Tens/day  | `:active { transform: scale(0.97) }`, `transition: transform 160ms ease-out` |

### Rejected Candidates

- `CommandMenu.tsx:12` - Command palette toggle. **Rejected:** Keyboard-initiated, 100+/day. Never animate.
```

## 5. Validation Gate

- [ ] Target platform and toolkit recorded (Step 0).
- [ ] The reply names this skill and lists only the references that were opened.
- [ ] Read-only operation enforced (zero source files modified).
- [ ] High-frequency (100+/day) keyboard shortcuts rejected with explicit rationale.
- [ ] Suggested motion specifies exact numeric duration and cubic-bezier curve.
- [ ] Output capped at 5-7 high-conviction opportunities.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Outputting vague suggestions like "add a fade here".
- **Over-execution threshold:** Proposing motion for command palettes or input focus states.
- **Calibration default:** Err toward zero suggestions if codebase contains only functional data tables.

## 10. Examples

**Input:** "Sweep my Dashboard component for animation opportunities."
**Output:** Markdown table emitted with button press scale fix; CommandMenu rejected with rationale.
