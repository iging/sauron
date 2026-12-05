# Prompting Skills

Skills for prompts and skill authoring.

| Skill | Command | Purpose |
| --- | --- | --- |
| **audit-prompt** | `/audit-prompt` | Validate prompts, skills, and docs against docs/06-safety-and-governance/skill-standard.md before they are declared production-ready. |
| **coach-user-through-task** | `/coach-user-through-task` | Turn any "I want to do X but I don't know how" into a finished result the user built with their own hands. |
| **create-skill** | `/create-skill` | Interactively interviews the user to extract full requirements and scaffolds a Tier-5 compliant SKILL.md. |
| **draft-skill-from-description** | `/draft-skill-from-description` | Turn a plain-language description of a desired behavior into a properly structured, installable SKILL.md following Anthropic's skill-authoring best practices: trigger-optimized description, explain-the-why instructions, output templates, examples, and anti-trigger calibration. |
| **generate-agent-config** | `/generate-agent-config` | A production-grade prompt to automatically generate best-practice AGENTS.md and CLAUDE.md files based on the actual repository context. |
| **rewrite-imported-skills** | `/rewrite-imported-skills` | Audit, sanitize, refactor, and elevate third-party or reverse-engineered prompts and skills into original, Tier-5 enterprise specifications per docs/06-safety-and-governance/skill-standard.md. |
| **teach-prompt-writing** | `/teach-prompt-writing` | A highly advanced teaching prompt that acts as a distinguished mentor, guiding users through modern prompt engineering techniques, anti-patterns, and tool-specific optimizations. |
| **write-chat-app-prompt** | `/write-chat-app-prompt` | Turn any rough prompt, half-formed idea, or task description into a finished, ready-to-send prompt optimized for Opus 4.8 (with adaptive thinking) inside the chat app, claude.ai, the Mac app, the iOS app, NOT the API. |
| **write-image-prompt** | `/write-image-prompt` | A production-grade prompt for generating highly detailed Midjourney v6 text-to-image prompts from reference images, enforcing a specific minimal-design aesthetic. |
| **write-long-task-prompt** | `/write-long-task-prompt` | Turn any rough prompt, idea, or task description into a finished, ready-to-send prompt optimized for Claude Fable 5 in the chat app (claude.ai, Mac, iOS, Android) or Cowork, NOT the API. |
| **write-structured-prompt** | `/write-structured-prompt` | Restructure messy, rambling, or stream-of-consciousness requests into a clean task spec BEFORE executing them. |

## More Skills

| Skill | Command | Purpose |
| --- | --- | --- |
| **capture-agent-corrections** | `/capture-agent-corrections` | Turn a repeated correction into one placed rule. |
