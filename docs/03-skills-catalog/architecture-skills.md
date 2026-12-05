# Architecture Skills

## Folder Structure Advisor

Owner: Aragorn, System Architect. Trigger: /propose-folder-structure.
Chooses layer, feature, use-case, modular, workspace or progressive-flat organization from
product stage, team size, app surfaces, domain language and stack.
Proposes projects/<name>/context/core-domains/folder-structure.md with a tree and migration
rationale. Creates no application layout. Routes existing-file moves to repo-reorganizer.
Runs as the final proposal step in define-core-domains and define-enterprise-context.
Preserves dependency rules, public APIs, no-empty-folder and project-specific barrel rules.

The advisor starts from sourced industry-standard or tool-enforced layouts, then applies the
chosen generic pattern within those constraints. Its reference distinguishes official layouts
from community conventions and links to their primary sources.

## More Skills

| Skill | Command | Purpose |
| --- | --- | --- |
| **code-design-guide** | `/code-design-guide` | Structural design axioms for application code covering SOLID, composition over inheritance, DRY, KISS, YAGNI, AHA, Law of Demeter, and object-data duality. |
| **define-enterprise-context** | `/define-enterprise-context` | Execute a deep multi-phase enterprise interview to scaffold, populate, and maintain the 23 Enterprise Software Engineering Context domains (45 specification templates) into projects/<project-name>/context/software-engineering/. |
| **define-core-domains** | `/define-core-domains` | Act as Principal Systems Architect and Product Manager to translate a founder's initial brain dump into production-ready project core domain files within a project-scoped context directory (for example projects/<project-name>/context/core-domains/). |
