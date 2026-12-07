---
argument-hint: [tracker] [what the issue is about]
description: Draft a GitHub or GitLab issue or a Jira ticket with the type, labels, and fields filled in, and open it after you confirm
---

Draft an issue or ticket for `$ARGUMENTS`, following the `issue` skill.
Treat the first argument as an optional tracker. Run the `humanizer` skill over the title and
body, show the whole draft, and ask through the `ask` skill before anything reaches the tracker.
Create only after a yes, then report the URL and fields set. Without a yes, create nothing.
