# Building on Sauron Core

Any dashboard, editor extension, CI job, or desktop app can read Sauron data. This page lists
what such a tool can rely on, what it cannot, and how to keep the two sides apart.

## Ground rules

- A tool that reads Sauron data is a separate package in its own repository.
- Sauron Core never imports a tool, never names one, and never changes to suit one.
- A tool depends on a published `sauron-ai` version, not on a sibling folder path.
- Read the contracts below. Do not read internal files such as `dist/` or the `adapters/` source.

## What is stable

Each contract below carries a version. A breaking change to one needs a new major version of
`sauron-ai` and is listed in the changelog.

| Contract | Where | Version marker |
| --- | --- | --- |
| Agent spec schema | `schema/fellowship-agent.schema.json` | Package major version |
| Trace event schema | `schema/trace-event.schema.json` | Package major version |
| `sauron status --json` | Command output | `schemaVersion: 1` |
| `sauron list-installed --json` | Command output | Package major version |
| Config file | `sauron.config.yaml`, checked by `schema/sauron.schema.json` | Its own `version` field |

Adding a new optional field is not a breaking change. A reader must ignore fields it does not
know. Removing a field, renaming it, or changing its type is a breaking change.

### Agent spec schema

`core/fellowship/*.md` holds nine agent specs. Each starts with YAML frontmatter. The schema in
`schema/fellowship-agent.schema.json` describes it. The fields are `id`, `name`, `title`,
`department`, `invocation` (`slash_command`, `tag`, `intent_keywords`), `authority`
(`can_modify`, `must_not_modify`), `anti_patterns_prevented`, `toolset`, `shell`, and `model`.
The `id` equals the file name without `.md`. A test checks all nine specs against the schema, so
a tool can validate its own copies of agent definitions with the same file.

### Trace event schema and the events file

`schema/trace-event.schema.json` describes one event. It matches `validateTraceEvent` in
`adapters/tracing.ts`, and a test checks that the schema and the validator agree on a corpus of
valid and invalid events.

`sauron trace-report` reads `.sauron/traces.json`. The file is one JSON array, and each item is
an event:

```json
[
  {
    "traceId": "turn-42",
    "agent": "frodo",
    "span": "tool:Edit",
    "inputTokens": 1200,
    "outputTokens": 300,
    "startedAt": "2026-01-01T10:00:00Z",
    "endedAt": "2026-01-01T10:00:02Z",
    "skillTag": "skill:plan-feature",
    "status": "ok"
  }
]
```

Rules a reader can rely on:

- `traceId`, `agent`, and `span` are non-empty strings.
- `inputTokens` and `outputTokens` are integers of zero or more.
- `status` is `ok`, `failed`, or `retried`.
- `skillTag` is a string, `null`, or absent. Absent reads as `null`.
- `startedAt` and `endedAt` are meant to be ISO-8601, but the validator checks only that they are
  strings. A strict reader should parse them and handle failure.
- Extra fields are allowed and ignored.
- The file is one JSON array, not one event per line. A tool that adds events rewrites the whole
  array. If the file is missing, `trace-report` prints a note and exits normally. If it is not an
  array or holds an invalid event, `trace-report` fails with exit code 1.
- Events come from opt-in hooks that you set up. Redact secrets before you write them.

### `sauron status --json`

Prints one JSON object and exits with code 0. It writes nothing.

```json
{
  "schemaVersion": 1,
  "version": "5.0.0",
  "runtimes": [
    { "id": "claude", "name": "Claude Code", "file": "CLAUDE.md", "tier": "beta" }
  ],
  "agents": [
    { "id": "gandalf", "name": "Gandalf", "role": "Master Planner and Strategy Guide" }
  ],
  "skillCount": 296,
  "domainCount": 15
}
```

| Field | Type | Meaning |
| --- | --- | --- |
| `schemaVersion` | integer | Shape version. It is `1` now |
| `version` | string | Installed `sauron-ai` version |
| `runtimes` | array | One item per supported runtime. `tier` is `stable`, `beta`, `instruction-only`, or `core` |
| `agents` | array | The nine Fellowship agents |
| `skillCount` | integer | Skills in the catalog |
| `domainCount` | integer | Skill departments |

The counts and the list of runtimes change between releases. Show them, but do not hard-code them.

### `sauron list-installed --json`

Reads `.sauron/manifest.json` in the current folder and checks each recorded file on disk. It
writes nothing.

```json
{
  "manifest": "ok",
  "files": [
    { "path": ".claude/agents/frodo.md", "runtime": "claude", "state": "clean" }
  ]
}
```

| Field | Values |
| --- | --- |
| `manifest` | `ok`, `missing`, or `invalid`. When it is not `ok`, `files` is empty |
| `files[].path` | Path relative to the project root |
| `files[].runtime` | Runtime id, or `unknown` |
| `files[].state` | `clean`, `edited`, `merged`, `missing`, or `unsafe` |
| `files[].blockPresent` | Optional boolean, set on merged text files |

### Config file

`sauron.config.yaml` is the project config. `schema/sauron.schema.json` is the editor schema for
it, and the config `version` field says which layout the file uses. See
[Configuration Reference](configuration.md) and [Config v2 and Migration](config-v2.md).

## What is not stable

- Human-readable output of every command, including banners, wording, and column layout.
- Anything under `dist/`, `adapters/`, `bin/`, or `scripts/`.
- The file layout inside `skills/`, and the exact skill names, counts, and departments. Skills
  were renamed in 5.0.0 with no aliases.
- Files in `.sauron/` that are not named on this page, such as backups, reports, and graph output.
- The text of skill and agent bodies. Only the frontmatter of agent specs is a contract.
- Exit codes of commands that this page does not mention.

When in doubt, ask for a contract. Open an issue that names the data you need, and the shape can
be added with a schema and a test.

## Checking a reader against Core

1. Validate your copies of agent specs with `schema/fellowship-agent.schema.json`.
2. Validate your event files with `schema/trace-event.schema.json`.
3. In CI, run `npx sauron-ai status --json` and check `schemaVersion`. Fail with a clear message
   if it is higher than the version your tool knows.
4. Pin `sauron-ai` to a major version in your tool's `package.json`.
