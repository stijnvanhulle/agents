---
"@stijnvanhulle/claude-plugin": patch
"@stijnvanhulle/codex-plugin": patch
"@stijnvanhulle/cursor-plugin": patch
---

The house style asks for the picker when its last `Next` line asks the user to decide, and `create-pr` reuses an open request for the same work instead of opening a new one.
