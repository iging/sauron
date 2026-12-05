---
name: electron-guide
description: "Plans and reviews Electron application architecture, security, lifecycle, performance, packaging, and cross-platform release decisions without implementing application code. Use when: User asks to choose or review Electron for a desktop product / User asks to plan Electron main, renderer, preload, IPC, local Host, or process lifecycle / User asks to review Electron security, performance, packaging, updates, or OS support."
department: architecture
ownerAgent: aragorn
triggerCommand: /electron-guide
antiPatternsPrevented:
  - AP-1
  - AP-3
  - AP-4
  - AP-11
  - AP-18
  - AP-26
  - AP-28
  - AP-42
  - AP-44
  - AP-45
  - AP-52
  - AP-53
  - AP-60
---

# Electron Architecture

## 0. Identity

- **Role:** System Architect. Owns Electron process topology, trust boundaries, IPC contracts, lifecycle, and cross-platform trade-offs. Hands UI implementation, provider protocols, and OS enforcement implementation to their owning domains.
- **Role source:** Appendix A of skills/\_template/skill-name/SKILL.md (System Architect), mapped to Aragorn.
- **Authority:** Tier-5 architecture review guidance for Electron applications. Recommendations do not override product, security, or release approval.
- **Must not define:** Application business domains, provider-specific authentication or terms, OS isolation guarantees, or application implementation. Use provider, security, frontend, and release guidance for those decisions.
- **Normative base:** core/fellowship/aragorn.md, rules/engineering/architecture-boundaries.md, rules/common/code-style-standards.md, references/anti-patterns.md, docs/06-safety-and-governance/skill-standard.md, skills/content/writing-guide/SKILL.md, and the project context named by the user.
- **Research base:** skills/research/research-many-websites/SKILL.md and its references/batch-research-workflow.md, skills/research/synthesize-research/SKILL.md, and skills/research/fact-check-draft/SKILL.md.
- **Decision standard:** Record constraints, alternatives, evidence, ownership, failure behavior, risks, reversibility, and the reason an alternative loses. Keep product choices separate from technical facts.
- **Anti-pattern gate:** Blocks AP-1 (vague task), AP-3 (no success criteria), AP-4 (over-permissive agent), AP-11 (missing project context), AP-18 (unstructured output), AP-26 (scope creep), AP-28 (no stop condition), AP-42 (no target state), AP-44 (unlocked filesystem), AP-45 (no human review), AP-52 (no circuit breaker), AP-53 (tool trust without validation), and AP-60 (specification drift).

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                                                                                                                                                                                         |
| --- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Task             | Inspect an existing project, research current Electron guidance, and produce a bounded architecture review, decision record, or technical feasibility plan.                                                                                   |
| 2   | Target Tool      | Any agent runtime that can read project files and access current primary documentation.                                                                                                                                                       |
| 3   | Output Format    | Electron Architecture Review with a process map, decision table, security boundaries, release and performance gates, risks, and cited sources.                                                                                                |
| 4   | Constraints      | Preserve existing domain ownership. Keep project artifacts in English. Do not implement app code, install packages, or modify files without explicit authorization. Verify changing Electron behavior against current official documentation. |
| 5   | Input            | User goal, repository path, approved product constraints, supported OS targets, and relevant architecture context. Mark missing decisions as open items.                                                                                      |
| 6   | Context          | Prevents privileged renderer design, unverified process isolation, framework-driven domain sprawl, unsupported platform claims, and release surprises.                                                                                        |
| 7   | Audience         | System architects, Electron developers, security reviewers, release maintainers, and community contributors.                                                                                                                                  |
| 8   | Success Criteria | Existing boundaries are reused, process and trust boundaries are explicit, each critical claim has a primary source, each experiment has a binary gate and fallback, and no implementation begins without approval.                           |
| 9   | Examples         | See Section 10.                                                                                                                                                                                                                               |

## 2. Trigger Matrix

| Trigger                                                                                   | Fire? | Action                                                                                    |
| ----------------------------------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------- |
| User asks to choose or review Electron for a desktop product                              | YES   | Inspect existing context and deliver an architecture review.                              |
| User asks to plan Electron main, renderer, preload, IPC, local Host, or process lifecycle | YES   | Map ownership, data flow, risks, and verification gates.                                  |
| User asks to review Electron security, performance, packaging, updates, or OS support     | YES   | Research current primary sources and assess the requested scope.                          |
| User asks a single API fact with no architecture impact                                   | NO    | Answer from the current official API reference.                                           |
| User asks for provider subscription or legal analysis                                     | NO    | Route to provider-specific research and legal review.                                     |
| User asks to implement Electron application code                                          | NO    | Route to approved implementation planning and builder skills after architecture approval. |

## 3. Execution Workflow

### Step 1: Scope and inspect existing context

- **Action:** Read repository instructions, the named task sources, existing architecture, relevant security and engineering guidance, and applicable skills. Inspect only files tied to the request.
- **Input:** User scope, repository path, product constraints, and named context documents.
- **Stop Condition:** Stop when the target product, supported platforms, or requested deliverable is unclear enough to change the architecture. Ask one focused question.
- **Validation:** List the existing domains and artifacts that the review reuses. Do not propose duplicate domains before checking current ownership.

### Step 2: Research current Electron behavior

- **Action:** Check current Electron, Node.js, TypeScript, and target OS documentation. Prefer official primary sources. For a cross-cutting research cohort, group 10 to 25 deduplicated source URLs by topic. Follow the batch research retry and pending-verification rules. Use deep-research synthesis for multi-source findings and claim-level source checks for factual statements.
- **Input:** Architecture questions, version targets, and source topics such as process model, security, IPC, performance, data protection, packaging, and updates.
- **Stop Condition:** After two retries for an unavailable source, mark the claim as verification pending. Stop a decision if its only evidence is stale, secondary, or contradicted.
- **Validation:** Record source name, direct URL, access date, relevant version, supported platforms, and the exact claim it supports. Keep facts separate from recommendations and inferences.

### Step 3: Map process, authority, and data boundaries

- **Action:** Draw the flow among Electron main, renderer, preload, Local Execution Host, database, provider processes, terminals, and update services. Define who validates commands, owns durable state, holds credentials, and records events.
- **Input:** Existing component and domain maps plus current Electron process documentation.
- **Stop Condition:** Stop if a component has no owner, a renderer can reach a privileged API directly, or process authority is unclear.
- **Validation:** Keep renderer capabilities narrow. Use sandboxing, context isolation, disabled Node integration, a restrictive content policy, constrained navigation, and validated IPC senders. Expose specific preload methods, not raw IPC. Validate IPC payloads at runtime because TypeScript types do not exist at runtime. [Electron Security](https://www.electronjs.org/docs/latest/tutorial/security) [Context Isolation](https://www.electronjs.org/docs/latest/tutorial/context-isolation) [Electron IPC](https://www.electronjs.org/docs/latest/tutorial/ipc) [TypeScript type erasure](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch)
- **Validation:** Treat Electron renderer sandboxing as a UI boundary. It does not prove workspace isolation for provider CLIs or their descendants. Treat utilityProcess as a Node-capable process option and verify OS restrictions separately. [Electron Process Sandboxing](https://www.electronjs.org/docs/latest/tutorial/sandbox) [utilityProcess](https://www.electronjs.org/docs/latest/api/utility-process) [Node child process](https://nodejs.org/api/child_process.html)

### Step 4: Review lifecycle, local data, and operations

- **Action:** Trace startup, window close, background behavior, second launch, Host disconnect, provider crash, child-process cleanup, update, migration, backup, and restore.
- **Input:** Process map, persistence design, and release requirements.
- **Stop Condition:** Stop when crash recovery can replay an uncertain write, a project switch can change a running execution root, or an update can delete user data without consent.
- **Validation:** Define state transitions, timeout bounds, ownership, and recovery evidence. Review Electron fuses against the chosen Host startup method. Disabling the runAsNode fuse affects child_process.fork. Verify the selected process launch method in the packaged configuration. [Electron Fuses](https://www.electronjs.org/docs/latest/tutorial/fuses) [utilityProcess](https://www.electronjs.org/docs/latest/api/utility-process)
- **Validation:** Use fixed executables and argument arrays for provider launch. Do not pass untrusted content into shell command strings. Treat Windows command shims as a distinct reviewed launch profile. Verify descendant cleanup on each OS. [Node child process](https://nodejs.org/api/child_process.html)

### Step 5: Set cross-platform, security, and performance gates

- **Action:** Build a matrix for OS version, CPU architecture, Electron and Chromium versions, provider CLI, shell, terminal, isolation mechanism, credential backend, installer, update path, and support status.
- **Input:** Product support goals, current platform documentation, and measurable performance budgets.
- **Stop Condition:** Stop before claiming an OS profile is supported when its actual provider and child-process tree has not passed isolation checks.
- **Validation:** Define active, idle, hidden, and reduced-motion workloads. Measure per-process CPU, memory, frame time, event latency, and available GPU counters. Optimize from traces rather than assumptions. Electron performance guidance recommends measurement and profiling. [Electron Performance](https://www.electronjs.org/docs/latest/tutorial/performance)
- **Validation:** Check the selected credential store on each platform. Electron safeStorage encrypts strings and has platform-specific backends. It does not encrypt the full SQLite database. Reject credential persistence when the selected backend does not meet the threat model. [Electron safeStorage](https://www.electronjs.org/docs/latest/api/safe-storage)
- **Validation:** Define installer signing, app updates, rollback, and data migration per OS. Electron autoUpdater has different platform support. Linux needs a separately chosen distribution or update path. [Electron autoUpdater](https://www.electronjs.org/docs/latest/api/auto-updater)

### Step 6: Synthesize options and decisions

- **Action:** Compare viable topologies against the approved requirements. Record the recommended option, rejected alternatives, costs, owner, evidence, reversibility, and safe fallback. Map recommendations to existing project domains and backlog tasks.
- **Input:** Verified facts, architecture map, and feasibility gates.
- **Stop Condition:** Stop if a material product choice remains unapproved or a security assumption has no evidence.
- **Validation:** Each experiment has an objective, acceptance criteria, evidence, dependencies, pass/fail rule, and safe fallback. Do not create a domain for each process or feature.

### Step 7: Apply approved changes

- **Action:** Update only the explicitly approved architecture artifacts. Use the repository ConflictManager. Keep app source code and dependencies out of an architecture-only task.
- **Input:** User-approved documents and exact file scope.
- **Stop Condition:** Stop before any unapproved write, dependency installation, generated folder, experiment, or implementation.
- **Validation:** Review all changed files, links, contracts, traceability, and scope before handoff.

### Official source set

Recheck these living references during each review. Add official operating system or provider documentation when those boundaries are in scope.

- [Electron Process Model](https://www.electronjs.org/docs/latest/tutorial/process-model)
- [Electron Security](https://www.electronjs.org/docs/latest/tutorial/security)
- [Electron Context Isolation](https://www.electronjs.org/docs/latest/tutorial/context-isolation)
- [Electron Process Sandboxing](https://www.electronjs.org/docs/latest/tutorial/sandbox)
- [Electron Inter-Process Communication](https://www.electronjs.org/docs/latest/tutorial/ipc)
- [Electron utilityProcess](https://www.electronjs.org/docs/latest/api/utility-process)
- [Electron Fuses](https://www.electronjs.org/docs/latest/tutorial/fuses)
- [Electron Performance](https://www.electronjs.org/docs/latest/tutorial/performance)
- [Electron Application Packaging](https://www.electronjs.org/docs/latest/tutorial/application-distribution)
- [Electron Updating Applications](https://www.electronjs.org/docs/latest/tutorial/updates)
- [Electron autoUpdater](https://www.electronjs.org/docs/latest/api/auto-updater)
- [Electron safeStorage](https://www.electronjs.org/docs/latest/api/safe-storage)
- [Node.js Child Process](https://nodejs.org/api/child_process.html)
- [TypeScript for the New Programmer](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch)

## 4. Output Specification

# Electron Architecture Review

- **Scope:** Product, repository, platform targets, and review boundaries.
- **Status:** Planning, reviewed, blocked, or ready for a named next phase.
- **Existing context:** Files and domains reused.
- **Recommendation:** Selected topology with alternatives and decision reasons.

## Process and trust boundaries

Provide a diagram or table for main, renderer, preload, Host, database, provider processes, terminal, and external services.

## Decision records

| Decision | Options | Recommendation | Evidence | Consequence | Fallback |
| -------- | ------- | -------------- | -------- | ----------- | -------- |

## Security and lifecycle gates

List IPC, renderer, process-tree, workspace isolation, credential, crash, shutdown, and recovery criteria.

## Platform and release matrix

| OS and version | Architecture | Provider and shell profile | Installer and update path | Verification | Status |
| -------------- | ------------ | -------------------------- | ------------------------- | ------------ | ------ |

## Performance and accessibility

List workload, hardware, metrics, thresholds, accessibility checks, and profiling evidence.

## Risks and open decisions

Separate verified facts, recommendations, inferences, and product-owner decisions.

## Sources

Link each external factual claim to its current primary source and record the access date.

## 5. Validation Gate

- [ ] The review inspects existing repository context before proposing new boundaries.
- [ ] The recommendation maps ownership and authority across Electron processes.
- [ ] Renderer, preload, main, Host, provider, and OS process boundaries are explicit.
- [ ] IPC uses narrow commands, runtime validation, sender checks, and versioned contracts.
- [ ] Provider credentials do not enter renderer state, logs, or unapproved persistence.
- [ ] utilityProcess is not treated as workspace isolation.
- [ ] Provider launch and descendant termination are verified per OS profile.
- [ ] Performance claims use measured workloads and named hardware.
- [ ] Update, signing, data migration, and recovery paths are explicit per OS.
- [ ] Every experiment has all six required gate fields and a safe fallback.
- [ ] External claims link to current primary sources and state uncertainty.
- [ ] File changes stay within approved context paths and use ConflictManager.
- [ ] No application implementation begins without explicit approval.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Repeating generic Electron advice without reading the project architecture or current official sources.
- **Over-execution threshold:** Scanning unrelated repository areas, adding domains for each Electron process, selecting dependencies without evidence, or writing app code during an architecture review.
- **Calibration default:** Start with the current architecture and the smallest process model that satisfies the approved requirements. Keep provider and OS enforcement behind explicit adapters. For Sauron Visual Fellowship, use the approved Electron candidate as the baseline while treating every feasibility gate as unresolved until measured evidence passes.

## 9. Portability Matrix

| Runtime     | Status   | Notes                                                     |
| ----------- | -------- | --------------------------------------------------------- |
| Claude Code | untested | Markdown workflow has not been exercised in this runtime. |
| Cursor      | untested | Markdown workflow has not been exercised in this runtime. |
| Copilot     | untested | Markdown workflow has not been exercised in this runtime. |
| Windsurf    | untested | Markdown workflow has not been exercised in this runtime. |
| Kiro        | untested | Markdown workflow has not been exercised in this runtime. |
| Cline       | untested | Markdown workflow has not been exercised in this runtime. |
| Raw API     | untested | Markdown workflow has not been exercised without tools.   |

## 10. Examples

**Input:** “Should Electron main spawn each provider CLI directly?”

**Annotated execution flow:**

1. Inspect the existing Local Execution Host and process ownership.
2. Compare main-owned lifecycle with a separate Host or utilityProcess option.
3. Keep durable state and provider execution behind the Host contract when the approved architecture requires Host independence from the window.
4. Keep renderer requests narrow and validate them in preload, main, and Host boundaries.
5. Treat utilityProcess as a Node-capable process choice, not workspace confinement. Verify the provider and all descendants under the OS isolation gate.
6. Return the decision table, current Electron and Node sources, lifecycle experiment, pass/fail evidence, and safe fallback. Do not write application code.
