# Session: skills prompt audit (2026-12-04)

Full report and proposed diff: `docs/audits/skills-prompt-audit-2026-12-04.md`.
No skill, adapter or script is edited. No tests run. See [[open-items]].

## Scope

- 396 `SKILL.md` files, the anti-pattern references, the router and the skill template.
- Scripted scans and targeted reads. Advice inside skills is not fact-checked.

## Main finding

- The router misses on plural verbs because `crashes` stems to `crashe`.
- 106 skills lack the Trigger Matrix heading and 12 have an unreadable matrix.
- 117 skills contain an approval wait and 39 forbid code.
- So an agent can load the wrong skill and then stop without building.

## Findings by group

- Dated prompt text: 4. Skill and configuration files: 8. Routing text: 3.

## Top enhancements

1. Golden-query router test (code).
2. Stemmer fix (code).
3. "Use when / Not for" descriptions (prompt).
4. Tolerant trigger parser (code).
5. Conditional approval gate (prompt).
