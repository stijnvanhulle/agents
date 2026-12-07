---
"@stijnvanhulle/claude-plugin": minor
---

Claude Code gets an agents band above the prompt, with a Draft pane and guards on push, commit, and issue writes.

- Shows the branch, what `gate` would review, and the branch's pull request or merge request as a link with its checks, on a second row that a tap on the branch shows or hides.
- Adds `Gate`, `Open PR`, and `Draft` buttons, plus a `Push` button that shows what waits, with a lock icon until you say yes.
- Adds a `show_draft` tool that puts an issue draft in a pane while the picker asks.
- Counts picker questions you skipped in a decisions chip, with a pane to ask one again or drop it.
- Holds `git push` and the tools that write files to a branch until you say yes for that branch in that turn, and blocks pushes to the default branch, `main`, or `master` even after a yes.
- Blocks commits, merges, cherry-picks, and reverts on the default branch.
- Holds issue creates and comments on GitHub, GitLab, and Jira until you confirm the draft: one create per `Create it`, one comment or edit per `Post it`. Deletes, transfers, and writes in a loop stay held.
