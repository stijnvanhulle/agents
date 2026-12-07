---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

Every skill now has one shape, an `Input:` line, numbered steps, and `## Output`, and `pnpm agent-files` checks it.

- Show an argument hint in the Claude Code menu for 13 skills, such as `/deslop [file or path] [in folder]`.
- Hide the `git`, `github`, and `gitlab` helper skills from the menu, and let `git` run its read-only commands without a prompt.
- Point `humanizer`, `documentation`, `jsdoc`, and `conventions` at their neighbor skill in their descriptions.
