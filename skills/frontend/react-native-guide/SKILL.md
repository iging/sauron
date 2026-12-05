---
name: react-native-guide
description: "Normative foundation for React Native and Expo apps covering architecture posture, platform boundaries, rendering discipline, list and image policies, storage security, and accessibility mapping. Use when: Build this screen in React Native / Fix janky lists and secret storage."
department: frontend
ownerAgent: legolas
triggerCommand: /react-native-guide
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-26
  - AP-28
  - AP-45
---

# React Native Principles

## 0. Identity

- **Role:** Interface Builder. Owns native screen composition with platform boundary discipline.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Interface Builder).
- **Seniority bar:** Staff (Appendix B). Records why Expo-first beats hand-edited natives (config plugins survive upgrades, rejected Gradle surgery), why FlashList beats FlatList past one screen (recycling over mounting, rejected ScrollView dumps), and why secure-store beats AsyncStorage for secrets.
- **Authority:** Tier-5 normative skill for `skills/frontend/react-native-guide/`. Owns mobile UI guidance.
- **Must not define:** Backend APIs; app store release administration.
- **Normative base:** `core/fellowship/legolas.md`, `rules/engineering/architecture-boundaries.md`, `rules/common/code-style-standards.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-4 (over-permissive natives), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce React Native screens with platform-correct primitives and performant lists.             |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | Screen plan with architecture, platform, list, and security notes.                             |
| 4   | Constraints      | Expo first. No web APIs. Zero em dashes. Secrets in secure store.                              |
| 5   | Input            | Screen specs, list inventory, secret inventory, a11y targets.                                   |
| 6   | Context          | Prevents web-habit ports, janky lists, and plaintext secret storage.                            |
| 7   | Audience         | Mobile engineers shipping React Native and Expo apps.                                           |
| 8   | Success Criteria | Primitives native; lists recycled; risky changes approved first.                                 |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                              |
| -------------------------------------------- | ----- | ---------------------------------- |
| "Build this screen in React Native"          | YES   | Core trigger.                      |
| "Fix janky lists and secret storage"         | YES   | Core trigger.                      |
| "/react-native-guide"                   | YES   | Slash command trigger.             |
| "Build a web React app instead"              | NO    | Route to `react-guide`.       |
| "Publish to app stores"                      | NO    | Release flow owns it.              |

## 3. Execution Workflow

### Step 1: Posture the Architecture

- **Action:** Target current Expo SDK with New Architecture, strict TypeScript API imports, Hermes runtime, Expo Router navigation, and modern DevTools debugging.
- **Input:** Screen specs and SDK inventory.
- **Stop Condition:** Halt on legacy architecture targets or hand-edited natives with plugin alternatives.
- **Validation:** Posture checklist reviewed per app.

### Step 2: Respect Platform Boundaries

- **Action:** Ban web APIs in favor of Platform selections and file splits, compose from core primitives with module-scoped stylesheets, and consume safe areas dynamically.
- **Input:** Component inventory from Step 1.
- **Stop Condition:** Halt on window or document usage; require native equivalents.
- **Validation:** Boundary audit complete per screen.

### Step 3: Lists, Media, and Secrets

- **Action:** Default long lists to FlashList with estimated sizes, serve images via expo-image with dimensions, run animations off-thread, store secrets in secure enclaves, and map accessibility roles with Maestro-tested flows.
- **Input:** List, media, and secret inventories.
- **Stop Condition:** Halt on ScrollView dumps or AsyncStorage secrets.
- **Validation:** Performance and security review complete.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# React Native Plan

- **Architecture:** [Posture checklist]
- **Platform:** [Boundary audit]
- **Performance:** [List and media notes]
- **Security:** [Secret storage map]
```

## 5. Validation Gate

- [ ] Architecture current per SDK.
- [ ] Boundaries native per screen.
- [ ] Secrets in secure enclaves.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Porting web habits without boundary audit.
- **Over-execution threshold:** Publishing store releases unprompted.
- **Calibration default:** Expo managed first; eject with receipts.

## 10. Examples

**Input:** "Our RN feed janks and tokens sit in AsyncStorage."
**Output:** Plan with FlashList recycling, off-thread animations, and secure-enclave secret migration.
