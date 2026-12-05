---
name: rust-guide
description: "Builds Rust services with ownership discipline, typed errors, and async runtime care. Excludes unsafe-first designs. Use when: Build this service in Rust / Fix our clone and unwrap debt."
department: backend
ownerAgent: gimli
triggerCommand: /rust-guide
antiPatternsPrevented:
  - AP-1
  - AP-6
  - AP-18
  - AP-26
  - AP-28
  - AP-45
---

# Rust Principles

## 0. Identity

- **Role:** Service Builder. Owns service implementation with memory-safety guarantees inside scoped files.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (Service Builder).
- **Seniority bar:** Staff (Appendix B).
- **Authority:** Tier-5 normative skill for `skills/backend/rust-guide/`. Owns ownership, error, and async guidance.
- **Must not define:** Frontend clients; kernel or embedded targets as default path.
- **Normative base:** `core/fellowship/gimli.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and systems programming practice.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-18 (stale state), AP-26 (no scope boundary), and AP-28 (no stop condition).
- **Staff judgment:** Records why borrowing beats cloning on hot paths (clone-per-frame mortgages tail latency, rejected clone-to-silence), why `Result` beats exceptions (exclusive success-or-error modeling forces handling at the richest context), and why Rust serves the 20 percent latency-bound slice while Go serves the 80 percent.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                  |
| --- | ---------------- | -------------------------------------------------------------------------------------- |
| 1   | Task             | Produce Rust services with borrow-clean design, typed errors, and runtime-aware async. |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.       |
| 3   | Output Format    | Service plan with ownership notes, error taxonomy, and async policy.                   |
| 4   | Constraints      | Safe Rust by default. Errors typed per boundary. Zero em dashes. Clippy clean.         |
| 5   | Input            | Service spec, performance targets, error taxonomy needs, async workload shape.         |
| 6   | Context          | Prevents clone-and-unwrap codebases that fight the borrow checker.                     |
| 7   | Audience         | Backend engineers shipping performance-critical Rust.                                  |
| 8   | Success Criteria | Ownership explicit; errors typed; risky changes approved first.                         |
| 9   | Examples         | See Section 10.                                                                        |

## 2. Trigger Matrix

| Trigger                                    | Fire? | Notes                               |
| ------------------------------------------ | ----- | ----------------------------------- |
| "Build this service in Rust"               | YES   | Core trigger.                       |
| "Fix our clone and unwrap debt"            | YES   | Core trigger.                       |
| "/rust-guide"                         | YES   | Slash command trigger.              |
| "Write the frontend client"                | NO    | Out of scope for this skill.        |
| "Audit unsafe blocks in our kernel module" | NO    | Specialized review, not this skill. |

## 3. Execution Workflow

### Step 1: Design Ownership First

- **Action:** Assign data ownership per struct with borrow flows for hot paths and clone budgets only where measured. Let destructors carry cleanup instead of manual release blocks.
- **Input:** Service spec and performance targets.
- **Stop Condition:** Halt and ask when shared mutable state lacks an owner.
- **Validation:** Ownership notes recorded per hot type.

### Step 2: Type Errors per Boundary

- **Action:** Define error enums per layer with context, propagate with `?`, and map to status codes once at the edge. Ban `unwrap` on fallible production paths.
- **Input:** Failure modes from user.
- **Stop Condition:** Halt when unwrap appears on fallible paths; require handling.
- **Validation:** Error taxonomy reviewed with mapping table.

### Step 3: Constrain Async Runtime Use

- **Action:** Choose runtime flavor, block_on boundaries, spawn limits, and channel backpressure. Route blocking work to dedicated pools so async workers never stall.
- **Input:** Async workload shape.
- **Stop Condition:** Halt when blocking work enters async tasks; require spawn_blocking.
- **Validation:** Async policy reviewed with backpressure notes.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Rust Plan

- **Ownership:** [Borrow notes per hot type]
- **Errors:** [Taxonomy with status mapping]
- **Async:** [Runtime policy with backpressure]
```

## 5. Validation Gate

- [ ] Ownership explicit before logic.
- [ ] Errors typed with mapping.
- [ ] Async bounded with backpressure.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Cloning to silence the borrow checker.
- **Over-execution threshold:** Reaching for unsafe without measured need.
- **Calibration default:** Borrow first, clone with receipts, unsafe never by default.

## 10. Examples

**Input:** "Our Rust gateway clones everywhere and tasks stall under load."
**Output:** Plan with borrowed hot paths, typed errors, and backpressured spawn policy.
