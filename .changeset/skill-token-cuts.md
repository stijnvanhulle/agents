---
"@stijnvanhulle/claude-plugin": patch
"@stijnvanhulle/cursor-plugin": patch
"@stijnvanhulle/codex-plugin": patch
---

Every Claude Code session loads about 440 fewer tokens, and opening a pull request loads 1,350 fewer.

- `gate` reads its Review mode from `references/review.md` only when it reviews.
- The `user-questions` rule, the `house` style, and six descriptions drop text the `ask` skill and skill bodies already hold.
- A `gate` review lists only the Open PR steps that fail, then one line for the rest.

```diff
- | Branch | pass |
- | Changeset | fail: none for `@scope/core` |
+ | Changeset | fail: none for `@scope/core` |
+ Branch, checks, commits, body, push, and CI pass.
```
