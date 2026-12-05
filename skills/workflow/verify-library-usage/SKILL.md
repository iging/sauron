---
name: verify-library-usage
description: "Confirm that a package, version, and API exist and match this project before writing code against them. Use when: Add this library to our app / Write code with this SDK / The agent used a function that does not exist."
department: workflow
ownerAgent: frodo
triggerCommand: /verify-library-usage
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-26
  - AP-28
  - AP-45
  - AP-53
---

# Verify Library Usage

## 0. Identity

- **Role:** Service Builder. Owns grounding of library calls in the installed version before code is written.
- **Authority:** Tier-5 normative skill for `skills/workflow/verify-library-usage/`.
- **Must not define:** Dependency upgrade campaigns (`upgrade-dependencies`) or license policy (`check-dependency-licenses`).
- **Normative base:** `core/fellowship/frodo.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks guessed APIs, invented package names, and unasked dependency additions.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                          |
| --- | ---------------- | ------------------------------------------------------------------------------ |
| 1   | Task             | Check package identity, installed version, and API shape before use.            |
| 2   | Target Tool      | Any agent runtime with file reading. Web or registry access helps.              |
| 3   | Output Format    | A short evidence note, then the code.                                           |
| 4   | Constraints      | Never write a call from memory alone when the installed source can be read.     |
| 5   | Input            | Manifest, lockfile, installed package folder, official documentation.          |
| 6   | Context          | Models learn old versions and sometimes invent names that sound right.          |
| 7   | Audience         | Anyone who ships code written with an agent.                                    |
| 8   | Success Criteria | Every new call traces to the installed version or its matching documentation.   |
| 9   | Examples         | See Section 10.                                                                 |

## 2. Trigger Matrix

| Trigger                                          | Fire? | Notes                                   |
| ------------------------------------------------ | ----- | --------------------------------------- |
| "The package, method, or dependency version is wrong or invented" | YES | Core trigger. |
| "Check the SDK or library documentation before calling it" | YES | Core trigger. |
| "Add this library to our app"                    | YES   | Check identity before install.          |
| "Write code with this SDK"                       | YES   | Read the installed version first.       |
| "That function does not exist"                   | YES   | Trace the real API.                     |
| "/verify-library-usage"                          | YES   | Slash command trigger.                  |
| "Upgrade all our dependencies"                   | NO    | Route to `upgrade-dependencies`.        |
| "Check our licenses"                             | NO    | Route to `check-dependency-licenses`.   |

## 3. Execution Workflow

### Step 1: Find What Is Installed

- **Action:** Read the manifest and lockfile. Record the exact resolved version of each package the task touches. Use the project documentation folder inside the installed package when it ships one.
- **Input:** Manifest, lockfile, installed package folder.
- **Stop Condition:** If the project has no manifest, ask which versions it targets.
- **Validation:** A version is written down for every package used.

### Step 2: Confirm a New Package Is Real

- **Action:** For a package that is not installed, check the official registry. Confirm the exact name, publisher, repository link, recent releases, and known advisories. A near match to a popular name is a warning.
- **Input:** Registry page and the official project site.
- **Stop Condition:** Ask before adding any dependency. Stop if the name cannot be confirmed.
- **Validation:** The user sees the name, version, and why the project needs it.

### Step 3: Confirm the API Shape

- **Action:** Read type definitions, source, or documentation for the installed version. Check the function name, parameters, return value, and deprecation notices. Prefer what the installed code shows over a web page for another version.
- **Input:** Installed types or source, versioned documentation.
- **Stop Condition:** If sources disagree, say so and ask which version is correct.
- **Validation:** Each new call has a file path or documentation link as evidence.

### Step 4: Write and Prove

- **Action:** Write the code, then run the type check, build, or a small test that exercises the call.
- **Input:** Evidence note and project commands.
- **Stop Condition:** Stop after two failed attempts and report what the library actually does.
- **Validation:** The command output is reported.

## 4. Output Specification

```markdown
# Library Check

- **Package and version:** [name@version, source of the version]
- **Evidence:** [file or link per API used]
- **Proof:** [command and result]
- **Unverified:** [anything that could not be confirmed]
```

## 5. Validation Gate

- [ ] Installed version recorded for every package used.
- [ ] New packages confirmed in the registry and approved by the user.
- [ ] Every new call has evidence.
- [ ] A command exercised the code, or the gap is stated.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Writing calls because they look familiar.
- **Over-execution threshold:** Researching standard library calls the project already uses everywhere.
- **Calibration default:** Check anything new, external, or recently changed.

## 10. Examples

**Input:** "Add retries to our payment client with that HTTP library."
**Output:** The note shows the installed version, finds that the retry option moved in that version, uses the current option, and reports the passing type check.
