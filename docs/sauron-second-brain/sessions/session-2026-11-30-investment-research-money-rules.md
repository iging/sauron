# Investment Research Money Rules Integration

Date: 2026-11-30

## Request

Connect the user-supplied Money Rules Reference to the investment-research suite and
update the relevant routing, catalog and project notes.

## Decisions

- Store the rules in skills/workflow/investment-research/references/money-rules.md.
- Route general budgeting, saving, debt, credit-use and retirement-rule questions
  through the existing /investment-research entrypoint.
- Load the reference only when relevant. Keep it separate from routine market and
  asset research.
- Treat numeric rules as heuristics unless their source establishes a defined method.
  Preserve the requested simple Taglish style for Wealth Habit Plan explanations.
- Keep the scope educational. Do not turn reference rules into personal financial,
  investment, credit or retirement recommendations.

## Changes

- Added the money-rules reference with source links and caveats for the 50/30/20 split,
  Rule of 72, emergency savings, debt ratios, credit utilization, age-based allocation,
  employer contributions, retirement heuristics and local account distinctions.
- Corrected the broad employer-match note. SSS, GSIS, Pag-IBIG MP2, PERA, 401(k) and
  RRSP are not interchangeable products. Philippine PERA employer contributions are
  possible under specific conditions.
- Updated the root skill description, trigger matrix, conditional reference routing,
  validation gate, example and version.
- Updated the research router, workflow catalog, status, open items and lessons.
- No standalone Wealth Habit Plan or Money Rules file was found under skills/ or docs/.
  The new reference now connects through the investment-research root.

## Evidence and limits

- Sauron find-skill ranks investment-research first for a 50/30/20 and Rule of 72 query.
- Sauron add investment-research --dry-run simulated one skill and 20 files across
  .agents/skills and .claude/skills, with zero writes.
- The suite structure and reference links resolve. npm run check-docs and
  git diff --check pass.
- CFPB sources describe the spending split as a guideline and note that emergency
  savings needs vary. Investor.gov describes Rule of 72 as an estimate and asset
  allocation as dependent on horizon and risk tolerance.
- BSP and Philippine law sources distinguish PERA from other retirement arrangements.
  Verify current local product, tax and credit details during any country-specific task.
- The earlier npm test run exited 1 with 11 failures. This documentation update did
  not rerun that suite.

## Next steps

1. Install the suite in the intended runtime and check automatic invocation.
2. Connect a separate Wealth Habit Plan file if one is found elsewhere in the workspace.
3. Verify country-specific rules at the time of use.
