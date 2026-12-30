# Upgrading an Older Project

Use this when a project was set up with an older Sauron and a newer version rejects its
`sauron.config.yaml`, usually because a skill was renamed. Skill IDs have no aliases, so `init` and
`sync` stop on an ID the catalog no longer has.

## One command

```bash
sauron upgrade --dry-run
sauron upgrade
sauron sync
```

`upgrade` rewrites your config and reports what an older install left behind.

| It does | How |
| --- | --- |
| Rewrites old skill IDs | Uses the table shipped in `config/skill-renames.json`. Comments and other settings stay |
| Replaces retired skills | Names the replacement in the report |
| Drops a removed skill group | Lists the skills that replace it. Add the ones you used with `sauron add` |
| Migrates the config version | As described in [Config v2](config-v2.md) |
| Keeps a backup and a report | `.sauron/backups/` and `.sauron/upgrade-reports/` |

If an ID is neither in the catalog nor in the table, `upgrade` stops before it writes anything and
names the ID.

## What it reports and leaves to you

- **Skill folders from before the rename.** Folders that Sauron installed and you never edited. They
  are listed. `sauron upgrade --prune` removes them, keeps a copy in `.sauron/backups/`, and drops
  them from the manifest. A folder with an edited file stays. A folder Sauron never tracked, such as
  one you added by hand, is never touched.
- **Guide files with old text.** `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` belong to you. If they
  still hold rules or a "Governed by Sauron" line from an older version, review them and keep what
  your project needs.
- **Documents that name a skill by its old path.** For example `.agents/skills/lean-code`. Update the
  documents you maintain. Records such as handoffs and evidence can stay as written. A path to a
  folder that still exists is not reported.
- **The old context layout.** `context/core-domains`, `context/engineering-loop`,
  `context/software-engineering`, and `projects/<name>/context` are listed. Nothing is moved.

## Context folder

The context skills write to `docs/context/`. If your project already keeps its documents elsewhere,
set the folder instead of moving them:

```yaml
context:
  dir: context/core-domains
```

The folder must be inside the project. `sauron context check` reports nested folders, files missing
from the index, missing sources, leftover placeholder text, empty sections, and broken links. It
cannot tell whether a statement is true, so review the content yourself. `sauron doctor` mentions
the result.

## Skills you added by hand

Since 6.0, `sauron add` saves the skill in `sauron.config.yaml`, so `sync` keeps it up to date. An
older `add` was not saved. Run `sauron add <skill>` again for those, or list them under `skills:`.

See the [skill rename guide](../skill-rename-guide.md) for every old and new name.
