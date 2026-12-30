# Handoff: Sauron 6.0, Landing Redesign, and the Graph Page

2026-12-31 · Recipient: the next AI session, for Miguel. Covers the whole conversation from
2026-12-03 to 2026-12-31. Sections 1 to 3 are enough to start. The rest is reference.

## 1. Start here

1. Read `CLAUDE.md`, `docs/sauron-second-brain/claude.md`, then this file.
2. **Nothing from the 6.0 work or the landing redesign is committed.** It exists only on this computer.
   Do not discard, reset, stash, or switch branches in a way that loses it.
3. Nothing is half done. The last request, updating the graph page in Visual Fellowship, is finished.
4. Ask Miguel which item in section 3 to start. Do not commit, push, publish, or open a pull request
   until Miguel says so.

## 2. Current state

Checked on 2026-12-31.

| Repository | Branch | State |
| --- | --- | --- |
| `sauron` | `feature/sauron-6-0` | 218 changed or new paths before this handoff, uncommitted. One commit behind `origin/main` (PR 36, a lockfile bump). The branch is not on the remote |
| `sauron-landing` | `feat/landing-redesign` | 1,341 changed paths, uncommitted, mostly the replaced skill catalog. The live site is still the old one |
| `sauron-visual-fellowship` | `main` | **No commit exists yet.** Other agents work here |

- npm `latest` is `sauron-ai@5.0.0`. The version in `package.json` is still 5.0.0.
- Sauron checks today: 454 of 454 tests pass and `npx tsc --noEmit` passes.
- Open pull requests: Sauron has only [PR 37](https://github.com/iging/sauron/pull/37), a TypeScript
  7.1.2 bump that is not reviewed. The landing repository has none.
- Theme C of 6.0 is finished but uncommitted in the worktree
  `.claude/worktrees/angry-chebyshev-1916cb`, on branch `claude/angry-chebyshev-1916cb`.
- Four old stashes exist in Sauron. Keep them.

## 3. What is left

### A. Waiting for Miguel's decision

| # | Item | Notes |
| --- | --- | --- |
| 1 | First commit of Visual Fellowship | The most exposed work. Its only protection is a set of backup folders. Miguel said other agents work there, so ask first |
| 2 | Commit, push, and pull request for `feature/sauron-6-0` | Run `/progress-report` first, as Miguel prefers. The existing `progress-report-result.md` is old and describes PR 35 |
| 3 | Commit, push, and draft pull request for the landing redesign | See the Next.js notes in section 7 |
| 4 | A 5.0.1 patch before 6.0 | Published 5.0.0 still has the graph alias bug, the scan limit bug, the missing Excel script, and the Excel guide with a proprietary license line |
| 5 | `npm audit fix` in the landing repository | On 2026-12-29 the lint tools had 9 findings, 1 critical. None were in packages the site ships |

### B. Steps to release 6.0, in order

1. Merge Theme C by hand. Both sides changed `bin/sauron.mjs`, `docs/01-getting-started/cli-reference.md`,
   `docs/README.md`, and `package.json`. It adds two schemas in `schema/`, `status --json`, a guide named
   `building-on-core.md`, and tests.
2. Bring in the one commit from `origin/main`.
3. Commit per theme, with files staged by name. Push and open the pull request. Miguel merges.
4. Write `[6.0.0]` in `CHANGELOG.md`, change the version files, and test the packed tarball.
   Follow `docs/sauron-second-brain/runbooks/release-and-publish.md`.
5. Miguel logs in to npm and authenticates the publish.
6. After the release, refresh the landing catalog, its Setup section, and its Node version. They show 5.0.0.

### C. Known gaps, only when Miguel asks

- Installed skills mention `rules/...`, `core/fellowship/...`, and `skills/<department>/...`, which do not exist
  in a user's project. Miguel chose to fix this in Visual Fellowship only. A fix in the installer is still open.
- `set-up-skills-for-project`, `scripts/agents/scaffold-agents.mjs`, and the business and content suites
  still use the old context layout.
- Aliases inherited through `extends` in `tsconfig.json`, skipping duplicate files in `scan`, and a bundled
  recalculation script for the Excel skill.
- Worktree `sauron-backup-2026-12-04/pr/wt32` is left over. Its removal was denied twice, so ask first.
- Visual Fellowship: section 16 of `system-architecture.md` names internal Core files and waits for the Theme C
  schemas. `context.dir` was not set in its config on 2026-12-28. About 260 edited skill files no longer update
  through `sync`.
- Landing: search and filter reset on reload. At double text size, 320, 375, and 768 px scroll sideways.

### D. Not verified

- **Graph page:** speed. The last Sauron measurement was 243 ms per frame while the GPU was busy, against a target
  of about 20 ms. The older version was also slow at that moment, so this proves nothing yet. Also open: the
  whole scene at normal speed, all six widths, and reduced motion after the last two rounds. The exact file now in
  Visual Fellowship was not opened in a browser, only a test copy of the same project.
- **Landing:** a real phone, Safari, Firefox, and a screen reader.
- **Skills:** `write-less-code`, the context skills, and `design-suite` on a real task by an independent session.
- **Excel skill:** its examples and the LibreOffice check on a real workbook.
- **CLI:** `upgrade --prune` on other real projects, and the `init` picker keys in a real terminal.

## 4. What was done

| Date | Work | State |
| --- | --- | --- |
| Dec 3 to 5 | Skill audit, catalog rename, and new skills. 296 skills in 15 departments. `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` now belong to the user | Published in 5.0.0 (PR 34) |
| Dec 5 to 6 | Context skills write to a flat `docs/context/`. `context/` is their basis and ships with the package. `write-less-code` has 14 built-in references and a mandatory reading step | Merged in PR 35, not released |
| Dec 6 | 6.0 themes A, B, and D: Node 22 minimum, `add` saves the skill, `upgrade` rewrites old skill IDs and has `--prune`, `context.dir`, `sauron context check`, and `upgrading.md` | Uncommitted |
| Dec 6 | 6.0 theme C: published schemas and `status --json` | Uncommitted, separate worktree |
| Dec 6 | Visual Fellowship upgraded: 48 old skill IDs became 50, 94 old skill folders removed, `AGENTS.md`, `CLAUDE.md`, and paths fixed, documents changed to a separate repository | Uncommitted there |
| Dec 28 | `design-suite`: five anti-slop core rules, a CSS units guide, and a clearer flow that names the skill used and lists what was read. Copied to Visual Fellowship | Uncommitted |
| Dec 29 | Landing page: new layout with the eye as the main image, 5.0.0 catalog, 14 matching agent skills, Next.js 16.4.3 to 16.5.3, active navbar state, Setup steps that follow the scroll, parallax, animated terminal, a problems section, and a working logo link | Uncommitted |
| Dec 29 to 30 | Old details corrected across Sauron. Bugs fixed in `graph`, `scan`, and the Excel skill. YAML repaired in 64 brand presets. Excel guide rewritten | Uncommitted |
| Dec 30 | `sauron graph` page redesigned as an incursion, in several rounds. Visual Fellowship copy updated after each approval | Uncommitted |

`CHANGELOG.md` under `[Unreleased]` has the full list for users.

## 5. The graph page

Command: `node bin/sauron.mjs graph <folder>`. It writes `graph.json`, `graph-report.md`, and `graph.html` to
`.sauron/graph/`. The page is one offline file with raw WebGL2, no library, and no web font.

**The scene.** Each folder is a world, and each file is a tower. The worlds close in slowly and three guardians hold them.

1. **Anchor** (metal) reroutes the ionosphere into the gap first.
2. **Loom** (wind) sends the hoops. They grow, stand upright, and form a globe in every gap.
3. **Tide** (sea) swims inside the worlds and crosses the gaps, and raises a turning blue sea in each one.
4. Towers break where they are hit, during the hold too.
5. **Ember** (sun) comes when the three tire, or when someone presses **Separate the worlds**. Ember enters the
   middle of the largest gap while the others keep holding. They leave only when every world is apart.
6. The worlds then stand apart, the towers are repaired, and the page labels the imports between folders.

**Code** in `scripts/graph/incursion/`:

| File | Job |
| --- | --- |
| `physics.mjs` | Movement of the worlds, the stop, impacts, and breaking |
| `guardians.mjs` | Stages, flight, the route of Tide, and the call and work of Ember |
| `worlds.mjs`, `math.mjs` | World and tower building, shared math |
| `shaders.mjs`, `renderer.mjs` | Drawing |
| `main.mjs`, `page.html`, `page.css` | Controls, help text, and layout |

- These modules are joined into one script, so **top-level names must be unique across all of them**.
- Tests: `tests/unit/graph-incursion.test.mjs` (17 tests) and `tests/unit/graph-scanning.test.mjs`.
- Design rule: Sauron is public, so the guardians, props, and shots are original. The film is a reference
  only. Tell Miguel plainly when a request would copy it, and offer an original version.
- Visual Fellowship page: 1,206 files and 3,154 imports at the last update. Update it only after Miguel says yes.
  Back up its `.sauron/graph/` first, then confirm that `git status` is the same before and after.

**To preview a change:** tools are in `sauron-backup-2026-12-04/graph-preview-tools/`. `build.sh` still has paths
to old temporary folders, so correct them first. `serve.mjs` serves port 4177. Remove any temporary
`.claude/launch.json` entry afterwards.

## 6. Decisions and reasons

- **6.0 is a major release:** the context folder moved and Node 22 is required.
- **All four themes go into 6.0:** Miguel chose one breaking release instead of 6.0 and 6.1.
- **Visual Fellowship is a separate repository:** it avoids clashes with Core tags, hooks, releases, and license.
- **`context/` stays the basis of the context skills:** Miguel rejected short lists that replaced those files.
- **`write-less-code` carries its own references:** Miguel uses it most and does not want to call seven skills.
  The seven original skills stay, because they are reusable. There is no automatic sync between them.
- **Landing direction:** dark, with the eye as the main image. The logo, gold, and Geist font stay.
- **Terminal and graph visuals are code, not GIF files.**

## 7. Constraints

- Stage files by name. Never `git add .`. No force push, `reset --hard`, or work directly on `main`.
- Never stage `.vscode/settings.json` or `.sauron/manifest.json`. Do not edit the manifest or `.sauron/backups/` by hand.
- Keep local in Sauron: `context/PRD.md`, `context/TASKS.md`, `progress-report-result.md`, `video-release-5.0.0.md`.
- Keep local in landing: `LANDING-V3-PLAN.md`, `launch-audit-2026-11-02.md`, `progress-report.md`.
- Before a push: `npm run build`, `npx tsc --noEmit`, `npm test`, and `npm run check-docs`.
- `npm publish` packs what is on disk. Check `npm pack --dry-run` first.
- The guard hook blocks commands that contain secret file names or environment reads. If an action is denied,
  stop and tell Miguel. Do not find another way to do it.
- Do not call the advisor tool, which Miguel turned off. Do not start agents unless Miguel asks.
- Never store or repeat passwords, tokens, or one-time codes.
- The landing pull request must be a draft. Its body needs `<!-- next-upgrade: security; path="." -->`, and its
  commits must name the source and target Next.js versions, with why and how. Next.js creates `AGENTS.md` there,
  so include it.
- Three copies of `output-contract.md` in the context skills must stay identical. A test checks this.

## 8. How Miguel works

- Chat: Taglish, short, plain words, answer first. Files: English, with no em dashes, prose semicolons,
  banned words, or Latin abbreviations.
- Use they/them for Miguel.
- Use `design-suite` for interface work and `write-less-code` for code. Say which skill and references were used.
- Check hierarchy, type, and layout at 320, 375, 425, 768, 1024, and 1440 px without being asked.
- For large changes, plan first and wait for approval. Say clearly what was not tested.
- References in skills must be complete, in reference style, and without credits. Do not shorten or copy them literally.
- Miguel merges pull requests. After a merge, switch to `main` and pull when asked.

## 9. Do not repeat

- **Replacing the `context/` templates with short lists:** Miguel lost needed detail, so they were restored.
- **Copying skills word for word into references, or copying them at install:** Miguel rejected both.
- **Hoops around the worlds, a flat sea, or guardians placed from the camera:** all looked wrong. The gap must stay open.
- **Letting the three guardians leave when Ember arrives:** wrong. They hold until every world is apart.
- **Reddit and TikTok links for the scene:** Reddit is blocked, and TikTok asks for a CAPTCHA that must not be solved.
- **Running a Windows path without quotes in Git Bash:** backslashes are lost. Use quotes or forward slashes.

## 10. Backups

All in `../sauron-backup-2026-12-04/`. Keep them until the work is committed and trusted.

| Folder | Holds |
| --- | --- |
| `round12`, `round13`, `round14` | The graph scene before each of the last three rounds |
| `vf-graph-round11` to `vf-graph-round14` | Visual Fellowship graph files before each update |
| `vf-pre-upgrade-2026-12-06` | All of Visual Fellowship before its upgrade |
| `vf-core-domains-before-v1-2026-12-06`, `vf-design-suite-before-2026-12-29` | Its documents and design skill before changes |
| `landing-before-redesign-2026-12-29` | The old landing page |
| `round8/excel-before` | The old Excel guide |
| `graph-preview-tools` | Preview tools and the approved graph plan |

## 11. Opening prompt for the next chat

```text
Read CLAUDE.md, then docs/handoffs/2026-12-31-sauron-6-landing-and-graph.md in full.
Continue from that handoff. Reply in short Taglish and write files in English.
Check git status in sauron, sauron-landing, and sauron-visual-fellowship, read only.
Do not commit, push, publish, or change Visual Fellowship until I say so.
Then tell me what is left in section 3 and which one you recommend first.
```
