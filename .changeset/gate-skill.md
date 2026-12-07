---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

Rename the `review` skill to `gate`, and have it review the smallest diff first.

- Reviews a request's diff, the uncommitted changes, or the branch against `main`, whichever matches first.
- Reads whole files only when you ask for a full review, and judges only the lines the diff changes.
- Renames Ship mode to Open PR, and points `/create-pr`, `backlog`, `branch`, `deslop`, `tech-debt`, and the `code-reviewer` subagent at the new names.

```diff
- $agents:review #12
+ $agents:gate #12
```
