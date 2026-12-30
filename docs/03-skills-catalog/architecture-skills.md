# Architecture Skills

## Folder Structure Advisor

Owner: Aragorn, System Architect. Trigger: /propose-folder-structure.
Chooses layer, feature, use-case, modular, workspace or progressive-flat organization from
product stage, team size, app surfaces, domain language and stack.
Proposes docs/context/folder-structure.md with a tree and migration
rationale. Creates no application layout. Routes existing-file moves to reorganize-repository.
Runs as the final proposal step in define-core-domains and define-enterprise-context.
Preserves dependency rules, public APIs, no-empty-folder and project-specific barrel rules.

The advisor starts from sourced industry-standard or tool-enforced layouts, then applies the
chosen generic pattern within those constraints. Its reference distinguishes official layouts
from community conventions and links to their primary sources.

## More Skills

| Skill | Command | Purpose |
| --- | --- | --- |
| **code-design-guide** | `/code-design-guide` | Structural design axioms for application code covering SOLID, composition over inheritance, DRY, KISS, YAGNI, AHA, Law of Demeter, and object-data duality. |
| **define-enterprise-context** | `/define-enterprise-context` | Record the production standards that apply in docs/context and audit existing documents for drift. |
| **define-core-domains** | `/define-core-domains` | Turn a project idea into foundation documents in docs/context, with nothing invented. |
