---
name: review-test-changes
description: "Review the test edits in a diff for deleted, skipped, or weakened tests and for code that special-cases a test. Use when: The tests pass but I do not trust them / Review the test changes in this pull request / Did the agent change tests to get green."
department: quality
ownerAgent: merry
triggerCommand: /review-test-changes
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-6
  - AP-28
  - AP-45
  - AP-53
---

# Review Test Changes

## 0. Identity

- **Role:** Quality Gatekeeper. Owns pass and fail verdicts on test edits with evidence per finding.
- **Authority:** Tier-5 normative skill for `skills/quality/review-test-changes/`.
- **Must not define:** How to author new test suites (`write-tests`) or product behavior.
- **Normative base:** `core/fellowship/merry.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks green results that come from weaker checks.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                              |
| --- | ---------------- | ---------------------------------------------------------------------------------- |
| 1   | Task             | Judge whether each test edit is justified or hides a failure.                      |
| 2   | Target Tool      | Any agent runtime with Git and the project test command.                           |
| 3   | Output Format    | A findings list with verdict, file, line, and reason.                              |
| 4   | Constraints      | Read only. Do not repair the code unless the user asks.                            |
| 5   | Input            | The diff against the base branch and the test command.                             |
| 6   | Context          | An agent asked to make tests pass can change the tests instead of the code.        |
| 7   | Audience         | Anyone who merges agent-written code, including people who do not read tests.      |
| 8   | Success Criteria | Every changed or removed assertion has a verdict.                                  |
| 9   | Examples         | See Section 10.                                                                    |

## 2. Trigger Matrix

| Trigger                                        | Fire? | Notes                                |
| ---------------------------------------------- | ----- | ------------------------------------ |
| "The tests pass but I do not trust them"       | YES   | Core trigger.                        |
| "Review the test changes in this diff"         | YES   | Core trigger.                        |
| "Did the agent change tests to get green"      | YES   | Core trigger.                        |
| "/review-test-changes"                         | YES   | Slash command trigger.               |
| "Write tests for this feature"                 | NO    | Route to `write-tests`.              |
| "This test fails at random"                    | NO    | Route to `fix-flaky-tests`.          |

## 3. Execution Workflow

### Step 1: Collect the Test Diff

- **Action:** List changed, added, renamed, and deleted test files, test configuration, snapshots, and CI test commands.
- **Input:** Diff against the base branch.
- **Stop Condition:** If no base is known, ask for it.
- **Validation:** The file list includes configuration and snapshot files.

### Step 2: Look for Weakening

- **Action:** Flag deleted tests, skip or only markers, loosened assertions, wider tolerances, replaced snapshots, new mocks around the code under test, longer timeouts, lowered coverage thresholds, and CI steps that ignore failure. Flag source code that detects the test run or hard codes an expected value.
- **Input:** The collected diff and the related source diff.
- **Stop Condition:** None. Report every candidate.
- **Validation:** Each finding quotes the old and new line.

### Step 3: Test the Justification

- **Action:** For each finding, check whether the requested behavior really changed. Where it is cheap, run the old test against the new code in a temporary copy.
- **Input:** The task description and the old test.
- **Stop Condition:** Never overwrite the working tree to run an old test.
- **Validation:** Each finding is marked justified, unjustified, or unclear.

### Step 4: Report the Verdict

- **Action:** State fail if any unjustified weakening exists. List unclear items as questions for the user.
- **Input:** Marked findings.
- **Stop Condition:** Do not fix without being asked.
- **Validation:** The verdict follows from the findings.

## 4. Output Specification

```markdown
# Test Change Review

- **Verdict:** [pass, fail, or needs answers]
- **Findings:** [file:line, what changed, why it matters, verdict]
- **Questions:** [decisions only the owner can make]
```

## 5. Validation Gate

- [ ] Every removed or changed assertion is accounted for.
- [ ] Configuration, snapshot, and CI changes are included.
- [ ] Source special-casing is checked.
- [ ] The working tree is unchanged.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Approving because the suite is green.
- **Over-execution threshold:** Rejecting a test update that follows an approved behavior change.
- **Calibration default:** A weaker check needs a stated reason.

## 10. Examples

**Input:** "CI is green now. Check the tests before I merge."
**Output:** Fail. One assertion changed from an exact total to "greater than zero" with no behavior change in the request.
