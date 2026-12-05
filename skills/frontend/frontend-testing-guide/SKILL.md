---
name: frontend-testing-guide
description: "Frontend test strategy rules covering trophy-shaped investment, Vitest integration tests, Playwright journeys, visual regression, and CI sharding. Excludes backend API testing. Use when: Design our frontend test strategy / Fix flaky E2E suites."
department: frontend
ownerAgent: merry
triggerCommand: /frontend-testing-guide
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-6
  - AP-26
  - AP-28
  - AP-45
---

# Frontend Testing

## 0. Identity

- **Role:** Test Strategist. Owns coverage plans matched to risk areas across the frontend trophy.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Test Strategist).
- **Seniority bar:** Staff (Appendix B). Records why integration-heavy trophies beat unit-heavy pyramids on UI (behavior stability over refactor fragility, rejected prop-rename breakage), why Playwright covers journeys over features (maintenance cost compounds per test, rejected E2E-everything), and why visual tests run perpendicular to functional tiers.
- **Authority:** Tier-5 normative skill for `skills/frontend/frontend-testing-guide/`. Owns test strategy guidance.
- **Must not define:** Backend API test suites; production monitoring.
- **Normative base:** `core/fellowship/merry.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-3 (no success criteria), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                  |
| --- | ---------------- | -------------------------------------------------------------------------------------- |
| 1   | Task             | Produce a trophy-shaped test plan with tooling, ratios, and CI wiring per tier.        |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.       |
| 3   | Output Format    | Test plan with tier ratios, tool choices, and CI sharding notes.                       |
| 4   | Constraints      | Integration widest. E2E journeys only. Zero em dashes. Static analysis counts as base. |
| 5   | Input            | Critical journeys, component inventory, CI budget, flake history.                      |
| 6   | Context          | Prevents inverted pyramids that burn maintenance without confidence.                   |
| 7   | Audience         | Frontend engineers owning UI quality.                                                  |
| 8   | Success Criteria | Tiers sized by ROI; journeys covered; plan approved before wiring.                     |
| 9   | Examples         | See Section 10.                                                                        |

## 2. Trigger Matrix

| Trigger                             | Fire? | Notes                                |
| ----------------------------------- | ----- | ------------------------------------ |
| "Design our frontend test strategy" | YES   | Core trigger.                        |
| "Fix flaky E2E suites"              | YES   | Core trigger.                        |
| "/frontend-testing-guide"                 | YES   | Slash command trigger.               |
| "Test our backend APIs"             | NO    | Out of scope for this skill.         |
| "Monitor production uptime"         | NO    | Out of scope; observability owns it. |

## 3. Execution Workflow

### Step 1: Size Tiers by ROI

- **Action:** Allocate roughly 60 percent integration (RTL with MSW), 25 percent unit (Vitest pure logic), 10 percent E2E (Playwright journeys), 5 percent visual, over a static-analysis base of types plus lint.
- **Input:** Critical journeys and component inventory.
- **Stop Condition:** Halt when tiers invert toward E2E-heavy; require rebalancing.
- **Validation:** Ratio table recorded with tool per tier.

### Step 2: Wire Realistic Rendering

- **Action:** Drive components with userEvent in Testing Library, mock networks at MSW boundary, reuse Storybook play functions across Vitest and Playwright, and reserve real-browser component tests for visual-critical surfaces.
- **Input:** Component inventory from Step 1.
- **Stop Condition:** Halt on implementation-detail assertions; require user-visible assertions.
- **Validation:** Interaction coverage reviewed per critical flow.

### Step 3: Gate Journeys and Visuals in CI

- **Action:** Cover 10 to 20 journeys with Page Object Models, snapshot critical pages across browsers, shard runners with cached browsers, and quarantine flakes with owner deadlines instead of deletions.
- **Input:** CI budget and flake history.
- **Stop Condition:** Halt when flakes lack owners; require assignment.
- **Validation:** CI plan reviewed with shard and quarantine notes.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Test Plan

- **Tiers:** [Ratios with tools]
- **Journeys:** [Covered flows with models]
- **CI:** [Sharding with flake policy]
```

## 5. Validation Gate

- [ ] Tiers sized by ROI evidence.
- [ ] Interactions asserted user-visibly.
- [ ] Flakes owned with deadlines.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Writing E2E for everything without tiers.
- **Over-execution threshold:** Wiring CI suites unprompted.
- **Calibration default:** Integration widest; journeys few; visuals perpendicular.

## 10. Examples

**Input:** "Our E2E suite flakes daily and unit tests break on renames."
**Output:** Plan with integration-trophy ratios, MSW boundaries, journey-scoped Playwright, and flake quarantine policy.
