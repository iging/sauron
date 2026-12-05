# Session: REA skill catalog lookup

## Scope

- Check whether Sauron's existing skills cover the workflow in [REA](https://github.com/morluto/rea).

## Findings

- REA is an agent-connected reverse-engineering toolkit with MCP and CLI workflows. It investigates application behavior, JavaScript and Electron apps, websites, native binaries, and other targets, then returns evidence for analysis and reconstruction.
- The targeted `find-skill` query searched 388 skills. `radon-mcp` ranked first, but its scope is live React Native and Expo inspection through Radon IDE.
- `eye` is the closest file-analysis skill. It covers bounded static evidence such as APK and ASAR metadata, native headers, and HAR files. It does not provide REA's broad behavior tracing and agent-driven reconstruction workflow.
- No single existing skill appears equivalent to REA. The two nearest matches cover narrower, separate areas.

## Evidence and limits

- Ran `node bin/sauron.mjs find-skill` twice and checked the top two results from the targeted search against their scope.
- Reviewed the [REA repository README](https://github.com/morluto/rea).
- No code or skill catalog entries changed. No tests were run.

## Open decision

- None. This lookup is complete; no new skill was requested.
