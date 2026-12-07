---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

Add the `session` skill, which hands an independent task to its own session with a brief that stands alone.

- Starts a session grouped under the current one in Claude Desktop, and a worktree-isolated subagent in Claude Code and Cursor.
- Gives the brief six parts: background, task, where, leave alone, done, and report.
- `backlog` hands each confirmed issue to its own session through this skill.
