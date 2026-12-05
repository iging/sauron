# Session: skills rename (2026-12-05)

Rename map applied after owner approval. Nothing is committed, published or versioned.
See [[open-items]] and `docs/skill-rename-guide.md`.

## Result

- 279 installable skills in 14 departments. Four duplicates moved to the backup `retired` folder.
- Skill names follow plain patterns: verb and object, `-guide`, `-style`, `-suite`.
- Clean break with no aliases.

## Checks

- Typecheck and doc gate pass. Five tests fail with the same names as before any edit.
- Router cases: 31 of 31 in the top three, 30 of 31 first.

## Not done

- "Not for X" description lines. The search is lexical, so the words would also match.
- 120 installable skills appear on no catalog page.
- Behavior of skills in real runtimes is untested.

## Round 3: picker and instruction files

- A newly opened department in the picker starts unchecked.
- `AGENTS.md`, `CLAUDE.md` and `GEMINI.md` are user-owned: no markers, no change after an edit.
- Commands come from `package.json` scripts. Built-in writing and TDD rules are removed there.
- Round 4: runtime rule files are user-owned. Built-in writing and TDD rules are gone.
