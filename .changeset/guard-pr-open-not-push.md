---
'@stijnvanhulle/claude-plugin': minor
'@stijnvanhulle/cursor-plugin': minor
'@stijnvanhulle/codex-plugin': minor
---

The guard asks before a PR or MR opens, and a push to a feature branch needs no yes.

- Say yes with a picker answer that starts with `Open`, or by typing "open the PR". Each yes opens one request.
- Push commits to a feature branch without a question. Pushes to the default branch, `main`, or `master` stay blocked.
- Expect `create-pr`, `backlog`, and `session` to push first and ask only before they open a request.
