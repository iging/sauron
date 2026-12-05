---
name: integrate-payments
description: "Add checkout or subscriptions so that prices are set on the server, access is granted only from verified events, and card data never touches the app. Use when: Add checkout to my app / Set up subscriptions / Take card payments."
department: backend
ownerAgent: frodo
triggerCommand: /integrate-payments
antiPatternsPrevented:
  - AP-1
  - AP-4
  - AP-14
  - AP-26
  - AP-28
  - AP-45
---

# Integrate Payments

## 0. Identity

- **Role:** Service Builder. Owns the payment path inside the scoped service.
- **Authority:** Tier-5 normative skill for `skills/backend/integrate-payments/`.
- **Must not define:** Event verification details (`handle-webhooks`), tax or legal advice.
- **Normative base:** `core/fellowship/frodo.md`, `rules/engineering/architecture-boundaries.md`, `references/anti-patterns.md`.
- **Anti-pattern gate:** Blocks client trusted amounts, live keys in development, and unverified entitlement.

## 1. Intent (9 Dimensions)

| #   | Dimension        | Value                                                                         |
| --- | ---------------- | ----------------------------------------------------------------------------- |
| 1   | Task             | Implement a payment flow in the provider's test mode.                         |
| 2   | Target Tool      | Any server framework and payment provider.                                    |
| 3   | Output Format    | Server code, event handling, and test evidence.                               |
| 4   | Constraints      | Test keys only. Secrets from the environment. No card data in the app.        |
| 5   | Input            | Products, prices, provider, success and cancel behavior.                      |
| 6   | Context          | A payment bug costs money and trust directly.                                 |
| 7   | Audience         | Developers and founders charging for the first time.                          |
| 8   | Success Criteria | Tampered amounts fail and access follows only verified payment events.        |
| 9   | Examples         | See Section 10.                                                               |

## 2. Trigger Matrix

| Trigger                              | Fire? | Notes                                 |
| ------------------------------------ | ----- | ------------------------------------- |
| "Add checkout to my app"             | YES   | Core trigger.                         |
| "Set up subscriptions"               | YES   | Core trigger.                         |
| "Take card payments"                 | YES   | Core trigger.                         |
| "/integrate-payments"                | YES   | Slash command trigger.                |
| "Our payment events run twice"       | NO    | Route to `handle-webhooks`.           |
| "Give tax advice for our sales"      | NO    | Out of scope.                         |

## 3. Execution Workflow

### Step 1: Define What Is Sold

- **Action:** List products, prices, currency, one time or recurring, refunds, and what access a payment grants.
- **Input:** User requirements and the provider's current documentation.
- **Stop Condition:** Do not invent prices or plans.
- **Validation:** The user confirms the list.

### Step 2: Create Charges on the Server

- **Action:** Look up the amount from server side product data using the identifier the client sends. Use the provider's hosted checkout or hosted fields. Send an idempotency key on create calls.
- **Input:** Product identifiers and test keys.
- **Stop Condition:** Never accept an amount from the client. Never collect raw card numbers.
- **Validation:** A request with a changed price has no effect.

### Step 3: Grant From Verified Events

- **Action:** Grant, renew, and remove access from verified provider events, following `handle-webhooks`. The success page only reports status.
- **Input:** Event types for payment, failure, refund, and cancellation.
- **Stop Condition:** Do not unlock anything from a redirect alone.
- **Validation:** Each event type has a handled result.

### Step 4: Test and Hold at Test Mode

- **Action:** Exercise success, decline, refund, and cancellation with the provider's published test cards.
- **Input:** Test environment.
- **Stop Condition:** Ask before switching to live keys or changing live products or prices. The user performs live setup.
- **Validation:** Test results are reported.

## 4. Output Specification

```markdown
# Payment Integration

- **Catalog:** [server side price source]
- **Flow:** [checkout method]
- **Events:** [event to access change]
- **Tests:** [case and result]
- **Left for you:** [live keys, provider settings]
```

## 5. Validation Gate

- [ ] Amounts come from the server.
- [ ] No card data reaches the application.
- [ ] Access changes only from verified events.
- [ ] Only test mode was used.

## 6. Anti-Triggers and Calibration

- **Under-execution threshold:** Marking an order paid when the browser says so.
- **Over-execution threshold:** Building a billing system when hosted checkout is enough.
- **Calibration default:** Hosted pages first.

## 10. Examples

**Input:** "Add a monthly plan to my app."
**Output:** A server created checkout session for a fixed price identifier, access granted from the verified subscription event, and a declined card test that grants nothing.
