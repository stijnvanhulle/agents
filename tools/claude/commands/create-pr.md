---
argument-hint: [note to work into the PR body]
description: Get the current branch ready for review and open the pull request
---

!`git status --short --branch`

Follow the `gate` skill's Open PR mode to get this branch ready for review and open the pull
request. Treat `$ARGUMENTS` as extra context for the PR body when it is not empty. When it starts
with `in <folder>`, use the branch checked out in that folder instead of the one above. Report
the PR URL and anything you left unticked.
