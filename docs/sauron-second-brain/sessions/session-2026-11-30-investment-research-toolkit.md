# Investment Research Skill Toolkit

Date: 2026-11-30

## Request

Create reusable Sauron-style investment research for PH, U.S. and global markets,
covering public assets, general investing education and a broad candidate source index.
Consolidate it into one workflow entry with internal modes.

## Decisions

- The installable entry is investment-research under skills/workflow.
- Seven specialist mode guides live inside the root suite and run through one
  /investment-research invocation.
- Research and education only. No personal trade calls, broker connections,
  credentials, order execution or guaranteed outcomes.
- The source directory is a candidate index. T1 is primary or official, T2 is
  education or professional material, T3 is commercial research or media, and T4 is
  social or community content.

## Changes

- Consolidated market-review, asset-research, portfolio-review, trade-process,
  investor-journal, strategy-evaluation and investment-source-check under the root.
- Updated nested module metadata so each guide is routed through /investment-research.
- Added a root selector that reads relevant guides in the same invocation and returns
  one integrated result.
- Retained the 189-host candidate source directory and research-router link.
- Updated the workflow catalog and project notes to describe one installable suite.
- Used ConflictManager create-only operations and checksum-guarded writes. Retired the
  former sibling module files through ConflictManager backups.

## Evidence and limits

- Sauron add investment-research --dry-run simulated one skill package for
  .agents/skills and .claude/skills with zero files written.
- The dry-run simulated 18 file outputs across the two runtime destinations.
- Sauron find-skill surfaces the relevant internal guide while returning
  /investment-research as its command.
- npm run check-docs passes. git diff --check passes after the catalog whitespace fix.
- The skill-creator quick validator could not run because the Python environment lacks
  PyYAML. Sauron finder and installer parsed the frontmatter successfully.
- The earlier npm test run exited 1 with 11 failures. Six symlink cases returned EPERM,
  two temporary schema fixtures returned ENOENT, and three installer or agent
  assertions failed. The restructure did not rerun that suite.
- The 189 hosts were not individually audited. Verify exact domains, source dates,
  access terms and jurisdiction during research.

## Next steps

1. Install the one suite into the intended runtime and check automatic invocation.
2. Investigate the prior 11 test failures separately.
3. Verify individual source hosts and terms before public distribution.
