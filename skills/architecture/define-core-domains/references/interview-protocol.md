# Foundation interview protocol

Goal: learn enough to write accurate documents, and no more.

## Before the first question

- Read the idea or notes the user gave.
- Read `docs/context/`, manifests, and code when they exist.
- Restate the goal in one sentence and ask the user to confirm it.
- List what you already know and what is missing.
- Point out statements that contradict each other and ask which one holds.

## Choosing questions

Ask a question only when the answer changes a file or a section. Typical gaps, in the order they
usually matter:

1. Who uses it and what problem it solves.
2. What the first release does and what it leaves out.
3. Platform and technology that are already decided.
4. What is stored, and who may see or change it.
5. Outside services and limits such as budget, time, or legal rules.
6. How the user will know it works.

Skip any item that is already answered or does not apply.

## Rules

- At most five numbered questions at a time. Wait for the answers.
- A small idea may need one short batch. A large one may need several.
- When the user does not know, offer options with a trade-off. Record only what they choose, and put
  the rest under `Open questions`.
- When the user asks you to stop asking, write only what is established and list what is open.
