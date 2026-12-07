---
"@stijnvanhulle/claude-plugin": minor
---

Claude Code gets an agents band above the prompt, with a Draft pane and guards on push, commit, and issue writes.

- Shows the branch, what `gate` would review, and the branch's pull request or merge request as a link with its checks, on a second row that a tap on the branch shows or hides.
- Adds `Gate`, `Open PR`, and `Draft` buttons, plus a `Push` button that shows what waits, with a lock icon until you say yes.
- Adds a `show_draft` tool that puts an issue draft in a pane while the picker asks.
- Counts picker questions you skipped in a decisions chip, with a pane to ask one again or drop it.
- Holds `git push` until you say yes in that turn, and blocks pushes to `main` or `master` even after a yes.
- Blocks `git commit` on the default branch.
- Holds issue creates and comments on GitHub, GitLab, and Jira until you confirm the draft, one create per yes.
