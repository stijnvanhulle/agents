# GitHub MCP tools

The MCP tool for each `gh` row in `SKILL.md`.

| Need | MCP |
| --- | --- |
| Read an issue | `issue_read` |
| Find duplicates | `search_issues`, or `gh api -X GET search/issues -f q="<keywords> repo:<owner>/<repo> is:issue"` |
| Valid labels, types, fields | `list_issue_types`, `list_issue_fields` |
| Create or triage an issue | `issue_write` with `method: "create"` or `"update"`, which also sets `type` and `issue_fields` |
| Comment on an issue or pull request | `add_issue_comment` |
| Read a pull request | `pull_request_read` with `get` and `get_review_comments` |
| Diff | `pull_request_read` with `get_diff` |
| Checks | `pull_request_read` with `get_check_runs` |
| Check out | `git fetch origin <branch> && git switch <branch>` |
| Open | `create_pull_request` |
| Review | `pull_request_review_write` with `event`, or a pending review plus `add_comment_to_pending_review` per inline finding |
| Reply to a review comment | `add_reply_to_pull_request_comment` |
| Close | `update_pull_request` with `state: "closed"`, after the comment |
| Merge | `merge_pull_request` with `merge_method` |

```json
{
  "method": "create", "owner": "<owner>", "repo": "<repo>",
  "title": "<title>", "body": "<body>", "type": "Bug", "labels": ["bug"],
  "issue_fields": [
    { "field_name": "Priority", "field_option_name": "High" },
    { "field_name": "Effort", "field_option_name": "Medium" }
  ]
}
```
