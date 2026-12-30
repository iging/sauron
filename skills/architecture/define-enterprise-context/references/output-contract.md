# Project context output contract

This contract is shared by `define-core-domains`, `define-enterprise-context`, and
`engineering-loop-suite`. The three copies are identical.

## 1. Where files go

All generated documents describe the user's project and live in the context folder of that
project. The folder is `context.dir` in `sauron.config.yaml` when it is set, and `docs/context/`
when it is not. In these skills `docs/context/` always means that folder. The folder is flat: no
subfolders. If the workspace holds several projects, ask which project root to use.

Run `sauron context check` after writing. It finds nested folders, files missing from the index,
missing sources, leftover placeholder text, empty sections, and broken links. It cannot tell
whether a statement is true, so review the content yourself.

Never write project facts into a skill folder.

## 2. Basis files and output files

Each skill has basis files. They install with the skill:

| Skill                       | Installed skill                    | In the Sauron repository        |
| --------------------------- | ---------------------------------- | ------------------------------- |
| `define-core-domains`       | `references/core-domains/`         | `context/core-domains/`         |
| `define-enterprise-context` | `references/software-engineering/` | `context/software-engineering/` |
| `engineering-loop-suite`    | `references/engineering-loop/`     | `context/engineering-loop/`     |

Use them like this:

- Go through every basis file and decide whether it applies to this project. Read the ones that do
  before asking questions or writing.
- A basis file shows what a good document considers. Its headings are candidate sections, not
  required ones.
- Never copy placeholder text, example values, example technologies, sample diagrams, or prefilled
  statements into the output. They are not facts about the user's project.
- Add a section the basis file misses when the project needs it.
- A `README.md` among the basis files is an index. It is never an output file.
- This contract replaces any process instruction inside a basis file, such as copying folders,
  filling every marker, or removing comments.

Output files:

- One topic has one output file, directly inside `docs/context/`, whichever skill writes it.
- Basis files in the merge map below feed the output file named there. Merge, and keep what is
  already there.
- Any other basis file gives its own name to its output, without its domain folder.
- Create a file only when there is established content for it.
- Keep `docs/context/README.md` as the index of the files and what each one owns.
- `implementation-plan.md` and `task-tracker.md` are working files, not the source of truth. Move a
  lasting decision from them into its topic file.
- A large subject with no basis file may get one more clearly named file in the same folder.

Merge map:

| Output file                  | Basis files that feed it                                                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `product-requirements.md`    | `product-requirements.md` (core domains and engineering loop)                                                         |
| `system-architecture.md`     | `system-architecture.md` (core domains and architecture domain), `architecture-blueprint.md`, `component-topology.md` |
| `system-design.md`           | `system-design.md`, `data-flow-and-runtime.md`                                                                        |
| `database-schema.md`         | `database-schema.md`, `schema-and-data-models.md`                                                                     |
| `api-contracts.md`           | `api-contracts.md`, `api-design-and-contracts.md`                                                                     |
| `security-policies.md`       | `security-policies.md`, `security-and-threat-model.md`, `auth-and-data-protection.md`                                 |
| `testing-strategy.md`        | `testing-strategy.md`, `test-strategy-and-suites.md`                                                                  |
| `coding-standards.md`        | `coding-standards.md` (core domains and engineering loop)                                                             |
| `design-system.md`           | `design-system.md`, `ui-and-component-architecture.md`                                                                |
| `state-management.md`        | `state-management.md`, `state-and-client-performance.md`                                                              |
| `deployment-workflows.md`    | `deployment-workflows.md`, `release-and-deployment-process.md`                                                        |
| `infrastructure-config.md`   | `infrastructure-config.md`, `infrastructure-architecture.md`, `environment-configuration.md`                          |
| `dependency-governance.md`   | `dependency-governance.md`, `license-and-dependency-governance.md`                                                    |
| `observability-telemetry.md` | `observability-telemetry.md`, `telemetry-and-signals.md`                                                              |
| `incident-response.md`       | `incident-response.md`, `incident-and-health-monitoring.md`                                                           |
| `performance-budgets.md`     | `performance-budgets.md`, `load-testing-and-benchmarking.md`                                                          |

When two files could still hold the same fact, keep it in one and link to it from the other. Design
token values belong in `design-tokens.md`, and technical debt in `technical-debt.md`.

## 3. Evidence rule

- Every statement traces to an answer from the user, an existing project file, or the code.
- A fact that is needed and unknown: ask for it.
- A fact that is not needed: leave the section out.
- The user does not know yet or defers: list it under one `Open questions` heading in that file.
- Do not fill gaps with typical values, example technologies, or recommendations written as facts.
  Offer a recommendation in chat, label it as one, and record it only after the user accepts it.
- End each file with a short `Sources` list that names the answers and files used.

## 4. Writing a document

- Include only the sections the project needs. There is no required section list and no minimum.
- Do not leave placeholders, empty sections, or "not applicable" rows.
- Keep one fact in one file and link to it from elsewhere.
- Read an existing file before changing it. Keep what the user wrote. Show the change and get
  approval before replacing or removing content.
- Never write a password, key, token, or personal data. Name the variable only.

## 5. Asking

1. Read `docs/context/`, project instruction files, manifests, and the relevant code first.
2. Ask only about gaps that change what will be written.
3. Ask at most five numbered questions at a time, then wait.
4. Stop asking when the files you plan to write have what they need.

## 6. Before writing

Tell the user which files you will create or update, why each one is needed, and what stays open.
Wait for approval.

## 7. Older locations

If `context/core-domains/`, `context/software-engineering/`, `context/engineering-loop/`, or
`projects/<name>/context/` exists, report it and offer to move the facts into `docs/context/`.
Unfilled template text is not a fact. Never move or delete files without approval.

## 8. After writing

Offer to add one line to the project's `AGENTS.md` that points to `docs/context/README.md`. Add it
only after approval.
