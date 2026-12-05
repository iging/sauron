---
name: content-suite
description: Root router and lifecycle dispatcher for Tier-5 Content & Growth AI Agent Skills.
department: content
ownerAgent: gandalf
triggerCommand: /content-suite
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-18
  - AP-26
---

# Content & Growth Router & Lifecycle Dispatcher

## 0. Identity

- **Role:** Content Strategist. Owns staged growth content lifecycles with audience-mapped outputs.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Content Strategist).
- **Seniority bar:** Staff (Appendix B). Records why staged lifecycles beat one-shot dumps (review gates per stage, rejected unreviewed output) and why audience mapping precedes drafting.
- **Authority:** Tier-5 normative root skill for `skills/content/content-suite/`.
- **Must not define:** Direct text drafting or visual rendering.
- **Normative base:** `rules/common/code-style-standards.md`, `references/anti-patterns.md`, `docs/06-safety-and-governance/skill-standard.md`.
- **Anti-pattern gate:** Blocks AP-1, AP-4, AP-26, AP-28, AP-44, and AP-45.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                 |
| --- | ---------------- | ------------------------------------------------------------------------------------- |
| 1   | Task             | Inspect prompts and dispatch matching sub-skills under `skills/content/content-suite/`. |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, or raw API.   |
| 3   | Output Format    | Structured routing decision and target skill execution handoff.                       |
| 4   | Constraints      | No direct content editing within router. Dispatch strictly to sub-skills.             |
| 5   | Input            | User request, raw draft, topic idea, post analytics, or SEO task.                     |
| 6   | Context          | Prevents generic copy generation, voice drift, and uncalibrated asset rendering.      |
| 7   | Audience         | Content creators, ghostwriters, growth marketers, and engineering teams.              |
| 8   | Success Criteria | Exactly one primary target sub-skill path resolved deterministically.                 |
| 9   | Examples         | See Section 10.                                                                       |

## 2. Trigger Matrix

| User Intent / Trigger Pattern | Targeted Phase                 | Target Skill File Path                                              |
| ----------------------------- | ------------------------------ | ------------------------------------------------------------------- |
| Reverse engineer viral post   | `01-audience-and-strategy`     | `01-audience-and-strategy/analyze-viral-post/SKILL.md`         |
| Analyze LinkedIn metrics      | `01-audience-and-strategy`     | `01-audience-and-strategy/analyze-linkedin-post-performance/SKILL.md`     |
| Calibrate voice profile       | `02-voice-and-humanization`    | `02-voice-and-humanization/capture-author-voice/SKILL.md`             |
| Anchor author voice           | `02-voice-and-humanization`    | `02-voice-and-humanization/keep-author-voice/SKILL.md`                  |
| Humanize AI content           | `02-voice-and-humanization`    | `02-voice-and-humanization/humanize-ai-text/SKILL.md`                  |
| Purge AI giveaway words       | `02-voice-and-humanization`    | `02-voice-and-humanization/remove-ai-giveaway-words/SKILL.md`              |
| Red pen critique loop         | `02-voice-and-humanization`    | `02-voice-and-humanization/edit-draft-in-passes/SKILL.md`         |
| Generate LinkedIn hooks       | `03-social-copywriting`        | `03-social-copywriting/write-linkedin-hooks/SKILL.md`                  |
| Author viral LinkedIn post    | `03-social-copywriting`        | `03-social-copywriting/write-linkedin-post/SKILL.md`               |
| Draft video script            | `03-social-copywriting`        | `03-social-copywriting/write-video-script/SKILL.md`       |
| Build presentation deck       | `04-visual-and-content-design` | `04-visual-and-content-design/build-slide-deck-outline/SKILL.md` |
| Render infographic PNG        | `04-visual-and-content-design` | `04-visual-and-content-design/build-infographic/SKILL.md`       |
| Build social carousel         | `04-visual-and-content-design` | `04-visual-and-content-design/build-social-carousel/SKILL.md`   |
| Optimize technical SEO        | `05-distribution-and-seo`      | `05-distribution-and-seo/optimize-technical-seo/SKILL.md`        |
| Generate creative prompts     | `06-creative-storytelling`     | `06-creative-storytelling/generate-story-prompts/SKILL.md`             |

## 3. Execution Workflow

### Step 1: Analyze Intent

- **Action:** Read prompt. Extract goal, media type, and voice constraints.
- **Stop Condition:** Stop and ask user if intent is ambiguous.
- **Validation:** Intent matches a row in Trigger Matrix.

### Step 2: Resolve Target Skill Path

- **Action:** Select exact sub-skill path corresponding to phase.
- **Stop Condition:** Decline execution if no sub-skill matches.
- **Validation:** Target file exists under `skills/content/content-suite/`.

### Step 3: Handoff Execution

- **Action:** Invoke target sub-skill with contextual inputs.
- **Stop Condition:** Handoff transfers control to sub-skill.
- **Validation:** Sub-skill executes internal workflow.

## 4. Output Specification

```json
{
  "phase": "02-voice-and-humanization",
  "target_skill": "skills/content/content-suite/02-voice-and-humanization/humanize-ai-text/SKILL.md",
  "reasoning": "Selected based on request to remove robotic tone."
}
```

## 5. Validation Gate

- [ ] Intent mapped strictly to one phase.
- [ ] Target sub-skill file exists.
- [ ] Router executes zero direct edits.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Direct drafting inside router bypassing specialized skills.
- **Over-execution threshold:** Routing simple 2-word typos through multi-stage workflow.
- **Calibration default:** Route multi-step content requests.

## 10. Examples

**Input:** "Audit this blog post and delete all AI giveaway words."
**Output:** Phase `02-voice-and-humanization`, target `skills/content/content-suite/02-voice-and-humanization/remove-ai-giveaway-words/SKILL.md`.
