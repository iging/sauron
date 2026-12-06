# Enterprise context interview protocol

Goal: establish the production facts this system needs, without asking about things it does not
have.

## Before the first question

1. Read `docs/context/`, instruction files, manifests, infrastructure files, and pipeline files.
2. Mark each domain in [context-domains.md](context-domains.md) as applies, does not apply, or
   unknown, and read the basis files of the applicable ones.
3. Show the user that list in a few lines and ask them to correct it.

## Order of questions

Ask about applicable gaps only, starting with what other answers depend on:

1. System shape, boundaries, and data that must stay consistent.
2. Users, permissions, private data, and any law or standard that applies.
3. Where it runs, how it is released, and how it is rolled back.
4. What failure costs: recovery targets, monitoring, and who responds.
5. Everything else that applies: integrations, AI, pipelines, performance, interfaces, cost, testing.

## Rules

- At most five numbered questions at a time. Wait for the answers.
- Each question must be able to change a document.
- Do not ask what the repository or an earlier answer already shows.
- Never suggest a number, vendor, or standard as if it were decided. Offer options with a trade-off
  and record only what the user picks.
- When the user does not know, record it under `Open questions`.
- When the user asks you to stop asking, write what is established and list what is open.

## Confirmation before writing

Summarize the facts, the files to create or update, the concerns judged not applicable, and the open
questions. Wait for approval.
