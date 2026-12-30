# Workflow Skills

The Workflow domain houses skills that govern project lifecycles, feature decomposition, engineering loop stages, session handoffs, and career advancement.

---

## Major Workflow Suites

### 1. Autonomous Dev (`autonomous-dev-suite`)

- **Owner**: Frodo
- **Trigger**: `/autonomous-dev-suite`
- **Description**: 8-stage end-to-end development suite governing ideation, workspace isolation, task decomposition, execution, quality testing, debugging, code review, and bootstraping.

### 2. Engineering Loop (`engineering-loop-suite`)

- **Owner**: Frodo
- **Trigger**: `/engineering-loop-suite`
- **Description**: 5-stage engineering loop designed to keep features aligned with architecture.
  - **Stage 1 (`plan-blueprint`)**: Mandates pre-coding alignment on terminology, architecture, and major decisions.
  - **Stage 2 (`extract-ui-tokens`)**: Extracts design tokens and color palettes directly from visual comps.
  - **Stage 3 (`inspect-new-code`)**: Audits implementation code line by line against the pre-coding blueprint.
  - **Stage 4 (`save-session-context`)**: Saves session state, active decisions, and immediate next steps to disk.
  - **Stage 5 (`triage-build-failure`)**: Diagnoses complex build failures and runtime bugs.

### 3. Career & Job Search (`job-search-suite`)

- **Owner**: Samwise
- **Trigger**: `/job-search-suite`
- **Description**: 4-phase professional workflow covering resume optimization, job targeting, technical interview preparation, and offer negotiation.

### 4. Caveman (`caveman`)

- **Owner**: Legolas
- **Trigger**: `/caveman`
- **Description**: Token conservation engine that compresses agent communication across commit messages, pull request reviews, document compression, and quick help.

---

## Standalone Workflow Skills

| Skill                                       | Owner   | Command                                    | Purpose                                                                             |
| ------------------------------------------- | ------- | ------------------------------------------ | ----------------------------------------------------------------------------------- |
| **write-product-requirements**                           | Gandalf | `/write-product-requirements`                           | Converts product ideas into structured product requirement documents.               |
| **plan-feature**                            | Gandalf | `/plan-feature`                            | Decomposes features into phased implementation plans.                               |
| **audit-new-project**                | Gandalf | `/audit-new-project`                | Audits codebases and generates architecture orientation guides.                     |
| **write-handoff-notes**                                 | Samwise | `/write-handoff-notes`                                 | Packages session context and next steps for team handoffs.                          |
| **reorganize-repository**                        | Samwise | `/reorganize-repository`                        | Cleans up and structures directories according to standard patterns.                |
| **shorten-command-output** | Legolas | `/shorten-command-output` | Makes shell commands return short output by using each tool's own quiet flags, filters, and limits. |
| **evaluate-pr-suggestions**                 | Legolas | `/evaluate-pr-suggestions`                 | Evaluates pull request comments and categorizes actionable changes.                 |
| **set-up-skills-for-project**                           | Frodo   | `/set-up-skills-for-project`                           | Converts projects into standardized modular configurations.                         |

## LLM Wiki

Owner: Gandalf, Context Steward. Trigger: /maintain-project-wiki.
Re-authored from Andrej Karpathy's idea, with the requested credit in the skill.
Compiles immutable sources into an interlinked wiki with index-first queries, cited pages,
append-only operations and lint reports. Includes schema, operations, tips and idea coverage.


## 5. Investment Research Suite

One installable workflow command: /investment-research-suite. The root workflow selects
only relevant internal modes and combines multi-mode work into one report. Users do
not need to invoke each mode separately.

The suite covers public-market research and education for the Philippines, United
States and global markets using public websites and user-provided files. It also has
an optional, source-linked money-rules reference for general budgeting, saving,
credit-use and retirement heuristics. It does not provide individualized financial
advice, broker access or order execution.

| Internal mode | Purpose |
| :-- | :-- |
| review-market | Dated market, sector and macro context. |
| research-investment-asset | Primary-source research on public companies and instruments. |
| review-portfolio | Descriptive exposure and overlap analysis for supplied holdings. |
| explain-trade-risk | Neutral research, risk and instrument education. |
| write-investor-journal | Structure supplied investment notes and outcomes. |
| evaluate-investment-strategy | Review a user-defined method and its data limits. |
| check-investment-source | Check sources against official records and advisories. |

The source directory contains 189 unique candidate hostnames. It is a discovery
index, not an audit or trust rating.

## More Skills

| Skill | Command | Purpose |
| --- | --- | --- |
| **resolve-merge-conflicts** | `/resolve-merge-conflicts` | Reconciles merge conflicts with three-way analysis, lockfile regeneration, and test-gated commits. |
| **verify-library-usage** | `/verify-library-usage` | Confirm packages and APIs against the installed version. |
