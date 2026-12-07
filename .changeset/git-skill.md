---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

A new `git` skill picks the diff a skill audits, and `gate`, `deslop`, `humanizer`, `documentation`, `jsdoc`, and `conventions` use it.

- With no file named, they check the uncommitted changes, or the branch against the default branch on a clean tree.
- `deslop` no longer audits the whole branch plus the uncommitted changes.
