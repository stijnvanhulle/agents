# Jira issues

- Story: a persona and acceptance criteria a tester can check one by one, one behavior each.
- Bug: steps and the actual behavior. Epic: the goal and its related stories.
- Split work that does not fit a sprint. A one-off fix is never an epic.
- Create and edit with `createJiraIssue` and `editJiraIssue`, after the yes from step 6, and link
  the ticket references. The title is the `summary` field.
- Put payloads in fences. Type inline backticks in Jira's editor and check the result.

## Description format

Read the `contentFormat` values in the tool's schema before you write the description, since
Atlassian connectors differ: one takes `markdown` or `html`, another `markdown` or `adf`.

With `html`:

- A collapsed section is `<details><summary>Title</summary>...</details>`.
- Bold is `<strong>`. The `html` format rejects `<b>`.
- A nested list inside `<details>` renders as written. A paragraph between two lists inside it
  gets glued to the list item above, so put that text in a list item.
- When the connector has `getContentFormatGuide`, read it for panels, tables, and media.

After a create or an edit, read the issue back with `expand=renderedFields` and compare the
rendered description with the draft.

## Comments

A connector can add and edit a comment, but has no call to delete one, so a wrong comment stays
until someone removes it in Jira. Show the comment text and ask, as step 6 says, before you post
it.
