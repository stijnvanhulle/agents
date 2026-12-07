---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

Four `/create-*` commands are gone, and `/create-pr` is now a skill of its own.

- Run `/agents:branch`, `/agents:changeset`, `/agents:issue`, and `/agents:brain-note` in place of the matching `/create-*` commands.
- Keep running `/agents:create-pr`, which now holds the Open PR steps, while `gate` only reviews.
