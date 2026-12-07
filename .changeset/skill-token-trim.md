---
"@stijnvanhulle/claude-plugin": patch
"@stijnvanhulle/cursor-plugin": patch
"@stijnvanhulle/codex-plugin": patch
---

Every Claude Code session loads about 125 fewer tokens, and `ask` groups up to 10 questions per picker call.

- Moves the `github` skill's MCP tools to `references/mcp.md`, so a `gh` run loads 268 fewer tokens.
- Trims repeated text from `gate`, `deslop`, `issue`, `gitlab`, the `gate` subagent, and three rules.
- Puts picker previews in a fenced `diff`, so `-` and `+` lines no longer render as bullets.
