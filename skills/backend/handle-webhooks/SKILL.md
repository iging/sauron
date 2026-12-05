---
name: handle-webhooks
description: "Receive events from another service safely: verify the signature on the raw body, reject on doubt, process each event once, and tolerate retries and disorder. Use when: Add a webhook endpoint / Our payment events run twice / Verify webhook signatures."
department: backend
ownerAgent: frodo
triggerCommand: /handle-webhooks
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-6
  - AP-26
  - AP-28
  - AP-45
---

# Handle Webhooks

## 0. Identity

- **Role:** Service Builder. Owns incoming event handling inside the scoped service.
- **Authority:** Tier-5 normative skill for `skills/backend/handle-webhooks/`.
- **Must not define:** Event streaming platforms (`kafka-guide`) or general endpoint scaffolding (`create-api-endpoint`).
- **Normative base:** `core/fellowship/frodo.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks unverified events, swallowed verification errors, and duplicate side effects.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                          |
| --- | ---------------- | ------------------------------------------------------------------------------ |
| 1   | Task             | Build or repair an endpoint that accepts third party events.                   |
| 2   | Target Tool      | Any server framework and agent runtime.                                        |
| 3   | Output Format    | Handler code, event storage, and tests.                                        |
| 4   | Constraints      | Fail closed. Verify before parsing. Secrets only from the environment.         |
| 5   | Input            | Provider documentation, signing secret variable name, event types.             |
| 6   | Context          | Providers retry, repeat, and reorder events, and anyone can call a public URL. |
| 7   | Audience         | Developers connecting payments, messaging, or source control events.           |
| 8   | Success Criteria | Forged and repeated events have no effect, and tests prove it.                 |
| 9   | Examples         | See Section 10.                                                                |

## 2. Trigger Matrix

| Trigger                                     | Fire? | Notes                                 |
| ------------------------------------------- | ----- | ------------------------------------- |
| "Add a webhook endpoint"                    | YES   | Core trigger.                         |
| "Our payment events run twice"              | YES   | Idempotency repair.                   |
| "Verify webhook signatures"                 | YES   | Core trigger.                         |
| "/handle-webhooks"                          | YES   | Slash command trigger.                |
| "Design a Kafka topic layout"               | NO    | Route to `kafka-guide`.               |
| "Create a CRUD route"                       | NO    | Route to `create-api-endpoint`.       |
| "Add checkout to my app"                    | NO    | Route to `integrate-payments`.        |

## 3. Execution Workflow

### Step 1: Read the Provider Contract

- **Action:** Confirm the signature scheme, the header names, replay protection, retry schedule, expected response time, and event identifiers from the provider's current documentation.
- **Input:** Provider documentation.
- **Stop Condition:** Do not guess a signing scheme.
- **Validation:** The scheme and the identifier field are written down with a link.

### Step 2: Verify Before Trusting

- **Action:** Read the raw request body before any parser changes it. Verify with the official library when one exists, compare in constant time, and check the timestamp window. Return an error and stop on any failure.
- **Input:** Raw body, headers, signing secret from the environment.
- **Stop Condition:** Never log the secret, and never continue after a failed check.
- **Validation:** A test with a changed body is rejected.

### Step 3: Process Once

- **Action:** Store the event identifier under a unique constraint in the same transaction as the effect, or hand it to a queue that does. A repeated identifier returns success without repeating the effect.
- **Input:** Data store and event identifier.
- **Stop Condition:** Ask before changing a database schema.
- **Validation:** A test sends the same event twice and sees one effect.

### Step 4: Respond Fast and Handle Order

- **Action:** Acknowledge quickly and move slow work to a background job with retries and a failure queue. Do not assume order. Read the current state from the provider when order matters.
- **Input:** Job system and provider API.
- **Stop Condition:** Ask before adding a queue dependency.
- **Validation:** An out of order test leaves the correct final state.

### Step 5: Prove the Paths

- **Action:** Test valid, forged, stale, duplicate, and unknown event cases with test keys.
- **Input:** Provider test tools.
- **Stop Condition:** Never use live keys in tests.
- **Validation:** Test output is reported.

## 4. Output Specification

```markdown
# Webhook Handling

- **Verification:** [scheme, raw body source]
- **Idempotency:** [identifier and constraint]
- **Async work:** [job and retry rule]
- **Tests:** [cases and results]
```

## 5. Validation Gate

- [ ] Signature verified on the raw body before parsing.
- [ ] Failures reject the request.
- [ ] A repeated event has one effect.
- [ ] Unknown event types are acknowledged and recorded.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Trusting the payload because the URL is hard to guess.
- **Over-execution threshold:** Building a platform for one low volume event.
- **Calibration default:** Verification and idempotency are required at any size.

## 10. Examples

**Input:** "Mark orders paid when the payment provider calls us."
**Output:** A handler that verifies the raw body, records the event identifier with the order update in one transaction, and passes a test that replays the same event.
