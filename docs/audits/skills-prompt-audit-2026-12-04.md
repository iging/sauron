# Skills prompt audit (2026-12-04)

Report and proposed diff only. No skill, adapter or script is edited.

## Scope and target

- Scope: `skills/` (396 `SKILL.md`, 738 Markdown files), plus `references/anti-patterns.md`,
  `adapters/skill-finder.ts`, the skill template and the ingest generator, where fixes land.
- Skipped: `core/agents/`, `core/fellowship/`, `rules/`, `.claude/commands/`.
- Target model: Claude Sonnet 5.5, the model running the audit. The `48` skill is audited
  against its pin (Opus 4.8) and `fable-prompter` against its pin (Fable 5).
- Caveat: these skills ship to other runtimes, so Claude-specific reasons may not transfer.
- Method: scripted scans, targeted reads and live `find-skill` queries. Most skill bodies
  are not read line by line. Domain accuracy of the advice inside skills is not checked.

## Summary

The largest accuracy loss is a chain, not one bad sentence:

1. The router misses. "login form crash" ranks `systematic-debugging` second.
   "login form crashes" drops it from the top five because `crashes` stems to `crashe`.
2. 106 skills have no `## 2. Trigger Matrix` heading and 12 more have a matrix the parser
   cannot read, so their trigger phrases never reach the ranking.
3. Session bootstrap tells the agent to follow the top result from Step 1.
4. 117 skills contain "Await user approval" and 39 say "zero code written by this skill".

Result: an agent can load the wrong skill, and that skill can forbid writing code.

| Group | Findings |
| --- | --- |
| 1. Dated prompt text | 4 |
| 2. Skill and configuration files | 8 |
| 3. Descriptions and routing text | 3 |
| 4. Request config | not applicable (no model request code in scope) |

## Measured router results

| Query | Top result | Verdict |
| --- | --- | --- |
| fix a bug where the login form crashes | forms-validation, flutter-principles | miss |
| the app crashes with an error | flutter-principles | miss |
| my app is slow | gitlab-ci | miss |
| debug why this test fails | execute-root-cause-debugging | good |
| write unit tests | write-a-test | good |
| design a database schema | database-principles | good |
| deploy to production | cicd-deployment | good |
| commit my changes | commit (`/caveman-commit`) | questionable |
| make the landing page look better | aida-landing-page-structure | questionable |

Verdicts are the auditor's judgment, not a labeled evaluation set.

## High confidence

### H1. Stemmer breaks plural and third-person verbs

- Location: `adapters/skill-finder.ts:142`
- Evidence: `tokenizeQuery("crashes fixes matches classes")` returns
  `crashe, fixe, matche, classe`.
- Pattern: Group 3, routing contract.
- Action: rewrite, then add a unit test.
- Trial of the patched logic: `crashes`, `fixes`, `matches`, `classes` and `boxes` now match
  their base forms. A wider `ch` rule breaks `caches` against `cache`, so the pattern is narrow.
  Words such as `approaches` still miss. `goes` and `status` stem oddly before and after.
- The existing `tokenizeQuery` test inputs do not use the new pattern. The suite is not run.
- `find-skill` loads `dist/`, so run `npm run build` after the edit.

```diff
+  if (word.length > 4 && /(tch|rch|nch|sh|ss|x|zz)es$/.test(word)) {
+    return word.slice(0, -2);
+  }
   if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) {
```

### H2. Eleven slash commands contain spaces

- Location: `triggerCommand` at line 6 of 11 files under
  `skills/workflow/prompt-engineering/prompts-by-category/`.
- Why: a slash command with spaces parses as a command plus arguments.
- A repository search finds the old strings only in these 11 files. No generator in
  `scripts/`, `adapters/` or `bin/` names that folder, so edit the files directly.
- Action: rewrite.

```diff
-triggerCommand: /cover letter generator
+triggerCommand: /cover-letter-generator
-triggerCommand: /blog post generator
+triggerCommand: /blog-post-generator
-triggerCommand: /image prompt generator
+triggerCommand: /image-prompt-generator
-triggerCommand: /agent config generator
+triggerCommand: /agent-config-generator
-triggerCommand: /architecture audit & readme generator
+triggerCommand: /architecture-audit-and-readme-generator
-triggerCommand: /code documentation generator
+triggerCommand: /code-documentation-generator
-triggerCommand: /commit message generator
+triggerCommand: /commit-message-generator
-triggerCommand: /git analyzer & progress report generator
+triggerCommand: /git-analyzer-and-progress-report-generator
-triggerCommand: /pr agent review & suggestion configuration
+triggerCommand: /pr-agent-review-and-suggestion-configuration
-triggerCommand: /pull request description generator
+triggerCommand: /pull-request-description-generator
-triggerCommand: /prompt engineer mentor
+triggerCommand: /prompt-engineer-mentor
```

### H3. Router JSON examples point to paths that do not exist (Group 2, volatile specifics)

```diff
 # skills/workflow/career-and-job-search/SKILL.md:104
-  "handoff_next": "skills/career-and-job-search/02-job-application-targeting/SKILL/SKILL.md",
+  "handoff_next": "skills/workflow/career-and-job-search/02-job-application-targeting/SKILL.md",
 # skills/workflow/content-and-growth/SKILL.md:84
-  "target_skill": "skills/content-and-growth/02-voice-and-humanization/humanize-ai-content.md",
+  "target_skill": "skills/workflow/content-and-growth/02-voice-and-humanization/humanize-ai-content/SKILL.md",
 # skills/frontend/mobile-react-native/SKILL.md:75
-  "target_skill": "skills/mobile-react-native/expo-native-ui/SKILL.md"
+  "target_skill": "skills/frontend/mobile-react-native/expo-native-ui/SKILL.md"
```

The `Authority` and `Validation` lines in these routers and in the four
`email-cover-letter-guide.md` copies also omit `workflow/` or `frontend/`.

### H4. Skills require reference files that do not exist (Group 2)

```diff
 # .../02-voice-and-humanization/humanize-ai-content/SKILL.md:61
-- **Action:** Run final scan against `references/humanizer-rules.md` and `references/anti-ai-style.md`.
+- **Action:** Run a final scan of the draft against the rules in this skill.
 # .../03-social-copywriting/generate-linkedin-hooks/SKILL.md:69
-- **Action:** Verify zero fake claims or sensationalist tropes exist. Check `references/hook-library.md` for pattern compliance.
+- **Action:** Verify zero fake claims or sensationalist tropes exist.
```

If those files exist elsewhere on your machine, add them instead.

- Flag: `personal-voice/SKILL.md:88` calls `references/profile-template.md` bundled.
  It is absent. Only you can supply it. `voice-profile.md` and `samples/` are user data.

## Medium confidence

### M1. Anti-pattern 34 recommends the scaffold anti-pattern 35 warns about (Group 1b)

Location: `references/anti-patterns.md:94`,
`skills/workflow/define-core-domains/references/anti-patterns.md:94`,
`skills/workflow/spec-reviewer/references/anti-patterns.md:96`. Edit the `Fixed` cell in all three.

```diff
-"Think through both approaches step by step. State tradeoffs before recommending."
+"Compare both approaches. State the tradeoffs and the deciding constraint, then recommend one."
```

### M2. Pressure language (Group 1a)

```diff
 # expo-native-ui/references/UI-GUIDE.md:62
-**CRITICAL: Always try Expo Go first before creating custom builds.**
+Start in Expo Go. Create a custom build when the app needs native code that Expo Go lacks.
 # cover-letter-generator/SKILL.md:23
-... You MUST include a standard professional salutation ... You MUST save the final output to ...
+... Include a standard professional salutation ... Save the final output to ...
 # cover-letter-generator/SKILL.md:33
-   - **Anti-AI Writing Enforcement**: You MUST follow all Anti-AI constraints listed in Section 3.
+   - **Writing style**: Follow the constraints in Section 3 so the letter reads as the candidate's own.
```

Similar emphasis in `excel-data-engine` and `social-sentiment-methodology.md` may guard
real failures (hardcoded values, ungrounded synthesis). Keep unless an eval says otherwise.

### M3. Domain skills carry a no-code approval gate (Group 1c and 2, wrong degrees of freedom)

Evidence in `skills/backend/django-principles/SKILL.md`, Step 4: "Await user approval" and
"zero code written by this skill". A knowledge skill that loads on "Build this product in
Django" then blocks the build. Your call, because it loosens a gate. Pilot one skill,
then apply through the template and generator.

```diff
-### Step 4: Handoff and Human Review
-
-- **Action:** Present the plan and request approval before coding.
-- **Input:** Completed plan.
-- **Stop Condition:** Await user approval.
-- **Validation:** Approval recorded; zero code written by this skill.
+### Step 4: Apply and Verify
+
+- **Action:** When the user asks to build or fix, implement and run the project checks. When the user asks for a plan, stop at the plan.
+- **Input:** Completed plan.
+- **Stop Condition:** Ask first before destructive, production or hard-to-reverse changes.
+- **Validation:** Check results are reported with their output.
```

The matching Validation Gate line "Human approval recorded before coding" changes with it.

### M4. Metadata sections load into every skill use (Group 2)

- `Portability Matrix` (272 skills) marks seven runtimes `verified` in 116 or more files.
  No per-skill check of that claim turns up in tests or scripts (Group 1d, unenforced).
- `Versioning & Changelog` is history narrative. `Anti-Pattern Compliance` restates steps.
- Action: move to frontmatter or a generated catalog file.
- Dependencies to change together: `skills/_template/skill-name/SKILL.md`,
  `scripts/skills/ingest-skills.mjs` (near line 640),
  `docs/06-safety-and-governance/skill-standard.md`, `docs/03-skills-catalog/overview.md`.

```diff
 # skills/_template/skill-name/SKILL.md
-## 9. Portability Matrix
-
-| Runtime     | Status   | Notes                           |
-| ----------- | -------- | ------------------------------- |
-(seven rows)
+## 9. Portability
+
+List only runtimes where this skill is known to behave differently, with the difference.
```

### M5. Two skills named `handoff` (Group 2, conflict)

`skills/workflow/handoff` (newer, 2026-09-26) and
`skills/workflow/prompt-engineering/prompt-auditor-skill/handoff` (2026-09-21) share a name
and command with different owners and behavior.

```diff
 # prompt-auditor-skill/handoff/SKILL.md
-name: handoff
+name: chat-handoff
-triggerCommand: /handoff
+triggerCommand: /chat-handoff
```

## Under-described routing text (Group 3, add)

- U1. 59 of 396 descriptions contain "when". Exclusions are rare. The router ranks on
  name, command, trigger rows and description only. Add "Use when ... Not for X (use Y)."

```diff
 # skills/backend/django-principles/SKILL.md
-description: Django plus DRF production rules covering ... Excludes frontend SPA builds.
+description: Use when building or fixing a Django or DRF service, including slow list endpoints, N-plus-one queries, auth gaps and deploy hardening. Not for frontend SPA builds.
```

- U2. 74 brand presets have one-line descriptions such as "Visual design preset and token
  system for tesla." Generate each from its `DESIGN.md` with mood, colors, type and fit.

```diff
 # skills/frontend/brand-presets/tesla/SKILL.md
-description: Visual design preset and token system for tesla.
+description: Use when a UI needs a Tesla-like look: full-viewport photography, near-zero decoration, one blue accent and white space. Not for dense dashboards.
```

- U3. The eight `investment-research` skills share `/investment-research`. Give each
  sub-skill its own command. This tree is uncommitted work, so no diff is proposed.

## Flags (no edit proposed)

- `48` and `fable-prompter` are pinned to Opus 4.8 and Fable 5 and overlap in triggers with
  `prompt-auditor`. The closing "think carefully" line in `48` fits its pinned model.
  Decide whether to retarget to current models or retire one.
- `image-prompt-generator` pins `--v 6.0`. Verify the current version before changing it.
- `execute-root-cause-debugging` and `systematic-debugging` overlap. Pick one primary and
  name it in the other's description.
- 106 skills lack the router heading, mostly brand presets and prompt templates.
- "248 installable skills" in the docs differs from the 250 entries counted from
  `list-skills` in this working tree, which includes uncommitted skills. Recheck at release.
  `CLAUDE.md` is generated by `adapters/claude.ts`, so fix generator inputs, not the file.

Clean in the scan: no `<thinking>` tag scaffolds, update cadences or grader language.
Caps and length rules in brand `DESIGN.md` files and writing deliverables are product specs.

## Enhancements, ranked

| Rank | Change | Type | Expected effect |
| --- | --- | --- | --- |
| 1 | Golden-query test: about 30 queries with expected skill in `tests/unit/skill-finder.test.mjs` | code | Makes every later edit measurable |
| 2 | Stemmer fix (H1) | code | Recovers plural and verb matches |
| 3 | "Use when / Not for" descriptions, colliding clusters first (debugging, testing, commit, landing page) | prompt | Better routing |
| 4 | Parser accepts router table formats; exclude `references/**/SKILL.md` from ranking | code | Hubs become findable by their triggers |
| 5 | Conditional approval gate (M3) | prompt | Skills execute instead of stopping at plans |
| 6 | Dropped: non-English synonym map, because all content stays English | none | none |
| 7 | Move metadata out of skill bodies (M4) | both | Less noise per load |
| 8 | Behavior evals for the 10 most used skills: same task with and without the skill | test | Shows which skills help |

Ranks 5 and 8 raise capability. Ranks 1 to 4 raise accuracy. None of the effects is
measured yet; rank 1 comes first for that reason.
