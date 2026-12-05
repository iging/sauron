---
name: supabase-guide
description: "Builds Supabase backends with Row Level Security, edge functions, and realtime channels done safely. Excludes raw SQL analytics tuning. Use when: Build our backend on Supabase / Fix our Row Level Security policies."
department: database
ownerAgent: gimli
triggerCommand: /supabase-guide
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-26
  - AP-28
  - AP-44
  - AP-45
---

# Supabase Principles

## 0. Identity

- **Role:** System Architect. Owns backend safety shape: tenancy model, policy coverage, and secret boundaries.
- **Role source:** Appendix A of `skills/_template/skill-name/SKILL.md` (System Architect).
- **Seniority bar:** Staff (Appendix B). Records why deny-by-default RLS beats permissive policies (one blanket rule leaks every tenant, rejected with-check-true shortcuts) and why indexed policy columns beat unindexed ones with measured 170x gaps.
- **Authority:** Tier-5 normative skill for `skills/database/supabase-guide/`. Owns RLS policy and backend wiring guidance.
- **Must not define:** Complex analytical query tuning; custom auth server builds.
- **Normative base:** `core/fellowship/gimli.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`, and Supabase security practice.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-4 (over-permissive access), AP-26 (no scope boundary), and AP-28 (no stop condition).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                          |
| --- | ---------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Task             | Produce a Supabase backend with RLS on every table, scoped storage, and typed clients.         |
| 2   | Target Tool      | Any agent runtime: Claude Code, Cursor, Copilot, Windsurf, Kiro, Cline, raw API.                |
| 3   | Output Format    | Backend blueprint with policies, function boundaries, and client patterns.                     |
| 4   | Constraints      | RLS enabled on all tables. Service role never ships to clients. Zero em dashes.                |
| 5   | Input            | Data model, auth providers, tenant rules, storage needs, realtime channels.                     |
| 6   | Context          | Prevents open-table breaches where anon keys read every row.                                    |
| 7   | Audience         | Full-stack engineers shipping on Supabase.                                                      |
| 8   | Success Criteria | Every table has tested policies; secrets scoped; blueprint approved before wiring.              |
| 9   | Examples         | See Section 10.                                                                                 |

## 2. Trigger Matrix

| Trigger                                      | Fire? | Notes                              |
| -------------------------------------------- | ----- | ---------------------------------- |
| "Build our backend on Supabase"              | YES   | Core trigger.                      |
| "Fix our Row Level Security policies"        | YES   | Core trigger.                      |
| "/supabase-guide"                       | YES   | Slash command trigger.             |
| "Build a custom auth server"                 | NO    | Out of scope; use Supabase Auth.   |
| "Tune our Postgres planner stats"            | NO    | Route to postgres skill.           |

## 3. Execution Workflow

### Step 1: Model Tenancy and Auth

- **Action:** Define tenant boundaries, auth providers, and role claims in app_metadata (never user_metadata). Revoke default anon and authenticated grants, then grant back only needed operations.
- **Input:** Product access requirements.
- **Stop Condition:** Halt and ask when tenant isolation rules stay undefined.
- **Validation:** Tenancy model recorded with claim design.

### Step 2: Write Fast RLS Policies per Table

- **Action:** Author separate select, insert, update, and delete policies with USING plus WITH CHECK pairs. Wrap auth calls as subqueries for per-statement caching, scope policies with TO clauses, and index every filtered column.
- **Input:** Schema and tenancy model from Step 1.
- **Stop Condition:** Halt when any table lacks policies; mark as blocking finding.
- **Validation:** Policy tests cover allow and deny paths per role from two real accounts.

### Step 3: Scope Functions, Storage, and Realtime

- **Action:** Keep service role server-side with edge functions authorizing callers themselves. Write storage policies on storage.objects scoped by bucket plus folder, add missing select policies behind upload errors, and authorize realtime channels separately with security-invoker views.
- **Input:** File and realtime requirements.
- **Stop Condition:** Halt when service role key appears in client code; require removal.
- **Validation:** Secret scan clean and bucket policies reviewed.

### Step 4: Apply and Verify

- **Action:** When the user asks to build or fix, apply the plan and run the project checks. When the user asks only for a plan or review, stop at the deliverable.
- **Input:** Completed plan.
- **Stop Condition:** Ask before deleting a file, adding a dependency, changing a database schema, pushing or publishing, or applying infrastructure, cluster, or production changes.
- **Validation:** Check results are reported with their output.

## 4. Output Specification

```markdown
# Supabase Blueprint

- **Tenancy:** [Model with JWT claims]
- **Policies:** [RLS per table with test notes]
- **Functions:** [Edge boundaries with secret scope]
- **Storage:** [Bucket policies and realtime rules]
```

## 5. Validation Gate

- [ ] Tenancy model recorded before policies.
- [ ] Every table carries tested RLS policies.
- [ ] Service role key absent from client code.
- [ ] Zero em dashes in deliverable.
- [ ] Approval recorded before deleting files, adding dependencies, changing schemas, pushing or publishing, or applying infrastructure, cluster, or production changes.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Creating tables without RLS policies.
- **Over-execution threshold:** Wiring production projects or rotating live keys unprompted.
- **Calibration default:** Deny by default; open rows explicitly per role.

## 10. Examples

**Input:** "Our Supabase anon key reads other tenants rows. Fix the policies."
**Output:** Blueprint with tenant JWT claims, per-table deny-by-default policies, and cross-tenant denial tests.
