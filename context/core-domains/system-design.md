# SYSTEM DESIGN: Runtime Components and Interaction Flows

> **Purpose:** Describe how the selected architecture executes critical workflows across runtime components and trust boundaries. Keep topology, domain ownership, stack choices, and dependency rules in system-architecture.md. Keep wire shapes, persisted fields, policies, state ownership, errors, telemetry, and budgets in their owning documents. Tier-3 template. Fill only applicable sections.

_Last updated: [DATE]_

---

## 1. Scope and Source Documents

- **Project:** [PLACEHOLDER: Project name and concise purpose.]
- **In-Scope Workflows:** [PLACEHOLDER: MVP workflows this design covers.]
- **Runtime Targets:** [PLACEHOLDER: Process, deployment, and operating-system targets.]
- **Design Status:** [PLACEHOLDER: Proposed, approved, or unresolved.]
- **Assumptions:** [PLACEHOLDER: List verified inputs and unresolved assumptions.]

| Concern                                               | Source of truth                         | System-design use                                       |
| :---------------------------------------------------- | :-------------------------------------- | :------------------------------------------------------ |
| Product scope and acceptance criteria                 | product-requirements.md                 | Identify the workflows and criteria covered here        |
| High-level topology, domains, stack, and module rules | system-architecture.md                  | Start from approved choices. Do not redefine them       |
| Commands, events, and integration shapes              | api-contracts.md                        | Reference contract names and versions                   |
| Entities, relationships, and persistence rules        | database-schema.md                      | Reference data ownership and durable boundaries         |
| Trust zones, permissions, and secret handling         | security-policies.md                    | Reference applicable policy and enforcement points      |
| UI state and synchronization                          | state-management.md                     | Reference source-of-truth and projection behavior       |
| Errors and recovery policy                            | error-handling.md                       | Reference error owners, retry rules, and safe fallbacks |
| Logs, events, and operational evidence                | observability-telemetry.md              | Reference local or remote observability policy          |
| Performance targets                                   | performance-budgets.md                  | Reference workload and acceptance thresholds            |
| Implementation and verification work                  | task-backlog.md and testing-strategy.md | Reference task IDs and evidence IDs                     |

Keep system design at the runtime-interaction level. Do not copy endpoint schemas, database columns, security policies, design tokens, or acceptance criteria into this document. Do not create a new core domain only because this document describes interactions among existing domains.

---

## 2. Runtime Component Map

Expand the approved topology into components that participate in the in-scope workflows.

| Component                | Owning domain or module | Responsibility                | Inputs and outputs                 | Excluded responsibility          |
| :----------------------- | :---------------------- | :---------------------------- | :--------------------------------- | :------------------------------- |
| [PLACEHOLDER: Component] | [PLACEHOLDER: Owner]    | [PLACEHOLDER: Responsibility] | [PLACEHOLDER: Contract references] | [PLACEHOLDER: Explicit boundary] |

```mermaid
flowchart LR
    Actor["User or external actor"] --> Client["Client or interface"]
    Client --> Entry["Trusted entry point"]
    Entry --> Workflow["Application workflow"]
    Workflow --> Domain["Domain module"]
    Workflow --> Port["Versioned contract or port"]
    Port --> Adapter["Infrastructure adapter"]
    Adapter --> Dependency["External dependency"]
    Workflow --> Store["Approved persistence boundary"]
    Store --> Projection["Read model or event projection"]
    Projection --> Client
```

Rename components to match the selected system. Omit unused nodes and connections. Keep the detailed module tree in system-architecture.md or the approved folder-structure proposal.

---

## 3. Trust and Process Boundaries

Describe where the system crosses a process, privilege, user, workspace, network, or data boundary.

| Boundary                | Caller        | Receiver      | Validation or permission check | Failure behavior | Source policy                   |
| :---------------------- | :------------ | :------------ | :----------------------------- | :--------------- | :------------------------------ |
| [PLACEHOLDER: Boundary] | [PLACEHOLDER] | [PLACEHOLDER] | [PLACEHOLDER]                  | [PLACEHOLDER]    | [PLACEHOLDER: Policy reference] |

```mermaid
flowchart LR
    Untrusted["Untrusted actor or input"] --> Gate["Validated entry point"]
    Gate --> Authorized["Authorized workflow"]
    Authorized --> Protected["Protected resource"]
```

For each boundary, record the identity checked, the data scope, the process owner, and the behavior when verification fails. Reference security-policies.md for the normative control. Do not treat prompts, UI state, or a working directory as an enforcement boundary.

---

## 4. Critical Workflow Sequences

Select the MVP workflows with the highest product, security, or recovery impact. Give each workflow an ID that matches its product story or backlog item.

| Workflow ID                  | Trigger and preconditions | Success outcome | Durable side effect | Acceptance and test references            |
| :--------------------------- | :------------------------ | :-------------- | :------------------ | :---------------------------------------- |
| [PLACEHOLDER: US or task ID] | [PLACEHOLDER]             | [PLACEHOLDER]   | [PLACEHOLDER]       | [PLACEHOLDER: AC, task, and evidence IDs] |

```mermaid
sequenceDiagram
    actor User
    participant UI as User interface
    participant Gate as Trusted entry point
    participant Flow as Application workflow
    participant Domain as Domain owner
    participant Adapter as Approved adapter
    participant Store as Persistence boundary
    User->>UI: Start [MVP workflow]
    UI->>Gate: Submit named intent
    Gate->>Gate: Validate identity, shape, scope, and permission
    Gate->>Flow: Forward approved intent
    Flow->>Domain: Execute domain operation
    Domain->>Adapter: Request contracted capability
    Adapter-->>Domain: Return result or persisted event
    Domain->>Store: Commit required state
    Store-->>UI: Publish approved read model
    UI-->>User: Show confirmed result or failure state
```

Replace the example with the selected transport and participants. Show validation, authorization, persistence, asynchronous work, and the user-visible outcome. Add separate sequences for approval, cancellation, retry, recovery, or failover when they change the safety behavior.

---

## 5. State and Event Lifecycle

Reference state definitions from state-management.md, api-contracts.md, and database-schema.md.

| Aggregate or process | Source of truth | Owner         | State-change trigger | Persist-before-publish rule | Freshness or ordering rule |
| :------------------- | :-------------- | :------------ | :------------------- | :-------------------------- | :------------------------- |
| [PLACEHOLDER]        | [PLACEHOLDER]   | [PLACEHOLDER] | [PLACEHOLDER]        | [PLACEHOLDER]               | [PLACEHOLDER]              |

```mermaid
stateDiagram-v2
    [*] --> Ready
    Ready --> Active: accepted command
    Active --> Succeeded: verified completion
    Active --> Failed: recorded failure
    Active --> Interrupted: uncertain outcome
    Failed --> [*]
    Succeeded --> [*]
    Interrupted --> RecoveryRequired: recovery check
```

Replace sample states with contract-defined states. Identify event producers, event consumers, deduplication keys, sequence ownership, projection behavior, and what the UI shows when evidence is missing. Do not invent state from animation, elapsed time, or a provider exit code.

---

## 6. Data and Context Boundaries

Describe which component reads or changes each data category. Keep field definitions and access rules in their owning documents.

| Data category | Producer      | Readers       | Writers       | Scope         | Policy or schema reference |
| :------------ | :------------ | :------------ | :------------ | :------------ | :------------------------- |
| [PLACEHOLDER] | [PLACEHOLDER] | [PLACEHOLDER] | [PLACEHOLDER] | [PLACEHOLDER] | [PLACEHOLDER]              |

Record which content stays local, which content leaves the device, and the user action that permits transfer. Reference database-schema.md for durable records and security-policies.md for credentials, permissions, audit, and deletion.

---

## 7. Failure, Retry, and Recovery

| Failure condition | Detection owner | Persisted state | Retry or recovery rule | Safe fallback | User-visible action |
| :---------------- | :-------------- | :-------------- | :--------------------- | :------------ | :------------------ |
| [PLACEHOLDER]     | [PLACEHOLDER]   | [PLACEHOLDER]   | [PLACEHOLDER]          | [PLACEHOLDER] | [PLACEHOLDER]       |

Reference error-handling.md for error codes and retry policy. State what happens when a dependency is unavailable, a process exits unexpectedly, an event is missing, persistence fails, or a side effect is uncertain. Never retry a non-idempotent action without the evidence required by its contract.

---

## 8. Concurrency and Resource Control

- **Concurrent work limits:** [PLACEHOLDER: Owner, default, and lower external limits.]
- **Queue and backpressure behavior:** [PLACEHOLDER: What waits, what rejects, and how users see it.]
- **Resource pressure behavior:** [PLACEHOLDER: How new work pauses without changing active scope.]
- **Ordering constraints:** [PLACEHOLDER: Per entity, workflow, provider, or workspace.]

Reference performance-budgets.md for measurable thresholds and task-backlog.md for implementation work.

---

## 9. Runtime Lifecycle and Deployment Interaction

| Lifecycle event                | Responsible component | Required action | Durable state | Failure behavior | Verification reference |
| :----------------------------- | :-------------------- | :-------------- | :------------ | :--------------- | :--------------------- |
| Startup or attach              | [PLACEHOLDER]         | [PLACEHOLDER]   | [PLACEHOLDER] | [PLACEHOLDER]    | [PLACEHOLDER]          |
| Normal shutdown                | [PLACEHOLDER]         | [PLACEHOLDER]   | [PLACEHOLDER] | [PLACEHOLDER]    | [PLACEHOLDER]          |
| Forced interruption or restart | [PLACEHOLDER]         | [PLACEHOLDER]   | [PLACEHOLDER] | [PLACEHOLDER]    | [PLACEHOLDER]          |

Reference deployment-workflows.md and infrastructure-config.md for packaging, environments, and release procedures. Keep detailed platform-specific security proofs in security-policies.md and the linked verification plan.

---

## 10. Contract and Verification Traceability

| Workflow ID                  | Domain owner  | API or event contract | Data entities | Security policy | Error behavior | Test and evidence IDs |
| :--------------------------- | :------------ | :-------------------- | :------------ | :-------------- | :------------- | :-------------------- |
| [PLACEHOLDER: US or task ID] | [PLACEHOLDER] | [PLACEHOLDER]         | [PLACEHOLDER] | [PLACEHOLDER]   | [PLACEHOLDER]  | [PLACEHOLDER]         |

Every in-scope MVP workflow maps to an acceptance criterion, an owning implementation task, and verification evidence. Keep acceptance criteria in product-requirements.md, task ownership in task-backlog.md, and test procedures in testing-strategy.md.

---

## 11. Decisions and Open Questions

| Decision or question | Owner         | Status                                     | Evidence needed | Safe fallback |
| :------------------- | :------------ | :----------------------------------------- | :-------------- | :------------ |
| [PLACEHOLDER]        | [PLACEHOLDER] | [PLACEHOLDER: Proposed, approved, blocked] | [PLACEHOLDER]   | [PLACEHOLDER] |

Do not report a proposed design or unrun verification as an approved decision or passed gate. Close each blocking question before implementing the workflow it affects.
