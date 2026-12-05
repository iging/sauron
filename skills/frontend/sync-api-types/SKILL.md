---
name: sync-api-types
description: "Regenerate client types from the API specification and never hand edit generated files. Use when: The frontend types do not match the API / Regenerate the API client / The backend response changed."
department: frontend
ownerAgent: legolas
triggerCommand: /sync-api-types
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-45
---

# Sync API Types

## 0. Identity

- **Role:** Contract Enforcer. Owns agreement between the API specification and the types that consume it.
- **Authority:** Tier-5 normative skill for `skills/frontend/sync-api-types/`.
- **Must not define:** API design (`rest-api-guide`, `grpc-guide`) or consumer contract testing (`verify-api-contracts`).
- **Normative base:** `core/fellowship/legolas.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks hand written copies of server types and edits to generated output.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                          |
| --- | ---------------- | ------------------------------------------------------------------------------ |
| 1   | Task             | Bring generated types in line with the current specification.                  |
| 2   | Target Tool      | Any agent runtime with the project generator.                                  |
| 3   | Output Format    | Regenerated files, a summary of changes, and follow up fixes.                  |
| 4   | Constraints      | Never edit generated files by hand. Never invent a specification.              |
| 5   | Input            | Specification file or endpoint, generator configuration.                       |
| 6   | Context          | Hand written types drift, and hand edits to generated files get overwritten.   |
| 7   | Audience         | Developers who consume an API from typed code.                                 |
| 8   | Success Criteria | A clean regeneration produces no diff and the type check passes.               |
| 9   | Examples         | See Section 10.                                                                |

## 2. Trigger Matrix

| Trigger                                    | Fire? | Notes                                |
| ------------------------------------------ | ----- | ------------------------------------ |
| "The frontend types do not match the API"  | YES   | Core trigger.                        |
| "Regenerate the API client"                | YES   | Core trigger.                        |
| "The backend response changed"             | YES   | Core trigger.                        |
| "/sync-api-types"                          | YES   | Slash command trigger.               |
| "Design a new REST resource"               | NO    | Route to `rest-api-guide`.           |
| "Write contract tests between services"    | NO    | Route to `verify-api-contracts`.     |

## 3. Execution Workflow

### Step 1: Find the Generator

- **Action:** Locate the specification (OpenAPI, GraphQL schema, or protocol buffers), the generator configuration, and the script that runs it.
- **Input:** Repository scripts and configuration.
- **Stop Condition:** If no specification exists, ask where the truth lives. Do not write one from guesses.
- **Validation:** The exact generate command is written down.

### Step 2: Identify Generated Files

- **Action:** Look for header markers, output folders in the configuration, and repository attributes that mark files as generated.
- **Input:** Generator output paths.
- **Stop Condition:** Do not hand edit any of these files.
- **Validation:** The generated set is listed.

### Step 3: Regenerate and Repair Callers

- **Action:** Update the specification first when it is the stale part, run the generator, then fix the code that no longer type checks. Report removed and renamed fields.
- **Input:** Current specification.
- **Stop Condition:** Ask before changing the generator version or adding a dependency.
- **Validation:** Type check passes and the diff of generated files matches the specification change.

### Step 4: Guard Against Drift

- **Action:** Offer a CI step that regenerates and fails when the working tree changes.
- **Input:** Existing CI configuration.
- **Stop Condition:** Ask before editing CI.
- **Validation:** A second run produces no diff.

## 4. Output Specification

```markdown
# API Type Sync

- **Source of truth:** [specification path]
- **Command:** [generate command and result]
- **Breaking changes:** [removed or renamed fields]
- **Callers fixed:** [files]
```

## 5. Validation Gate

- [ ] Generated files came from the generator only.
- [ ] Type check passes.
- [ ] Breaking changes are listed.
- [ ] Regeneration is repeatable.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Adding a field by hand to silence an error.
- **Over-execution threshold:** Replacing the project's generator without being asked.
- **Calibration default:** The specification wins over local types.

## 10. Examples

**Input:** "The user object has no avatar field in TypeScript but the API returns it."
**Output:** Finds the specification lacks the field, updates it after confirmation, regenerates, and shows the new type with a passing check.
