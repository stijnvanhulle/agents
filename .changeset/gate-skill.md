---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

Rename the `review` skill to `gate`, so it stops sharing a name with built-in review commands.

- `/create-pr`, `backlog`, `branch`, `deslop`, `tech-debt`, and the `code-reviewer` subagent point at the new name.

```diff
- $agents:review #12
+ $agents:gate #12
```
