# Claude Code plugin

The `agents` plugin provides shared skills, rules, the `gate` subagent, and the
`house` output style.

## Install

```bash
claude plugin marketplace add stijnvanhulle/agents
claude plugin install agents@stijnvanhulle
```

Restart Claude Code or run `/reload-plugins`.

Use `--scope project` to share the plugin with a repository or `--scope local` to install it
only for the current checkout.

## Included

- Slash entries for the skills, such as `/agents:branch`, `/agents:changeset`, `/agents:issue`,
  `/agents:brain-note [owner/repo] [idea]`, and `/agents:create-pr`
- Shared skills and convention rules. A session-start hook loads the always-on rules, and the
  `conventions` skill loads the file-scoped ones
- `gate` subagent
- `house` output style
- Guards on issue writes, comments, merges, and the default branch, with a Draft pane for issue
  drafts

## Guards

The guards load with the plugin from `hooks/guards/register.tsx` and have no switch of their
own. They draw nothing above the prompt.

The model fills the Draft pane with the `show_draft` tool right before it asks to create an
issue, so you read the whole draft while the picker is open.

The guards deny the tool call and say why. A yes lasts until the turn ends.

| Action | Needs your yes |
| --- | --- |
| Push to a feature branch, or open or edit a PR or MR | No |
| Create, edit, move, or close a GitHub, GitLab, Jira, or Linear issue | Yes |
| Comment on an issue, PR, or MR, or review a PR | Yes |
| Merge a PR or MR, or turn on auto-merge | Yes |
| Delete or transfer an issue, or delete a comment | Always held |

The merge guard reads `gh pr merge`, `glab mr merge`, a merge through `gh api`, `glab api`, or
`curl`, a `git push` with GitLab's `merge_request.auto_merge` option, and the GitHub, GitLab, and
Linear tools that merge. Each picker answer that starts with `Merge it` or `Merge the PR` allows
one merge. So does a message from you that starts with "merge it" or "merge the PR".

The main guard blocks a commit, merge, cherry-pick, revert, or `git am` on the default branch,
and a push to the default branch, `main`, or `master`, through `git push` or the GitHub and
GitLab tools that write files to a branch. It also holds a commit or push when it cannot read the
branch.

The tracker guard holds issue writes through `gh`, `glab`, `acli jira`, `jira`, `linear`, the Jira
and Linear APIs, and the GitHub, GitLab, Jira, and Linear tools. It also holds `gh pr comment`,
`gh pr review`, `glab mr note`, and the API calls and tools that do the same. Each picker answer
that starts with `Create it` allows one create. One comment or edit takes an answer whose verb
names the change: `Post it` for a comment or review, `Update it` for fields, `Move it` for a
status or sprint, `Close it`, or `Reopen it`. A `gate` answer, such as `Comment only` or
`Request changes`, allows one too.

Deletes, transfers, bulk updates, and writes inside a loop or `xargs` stay held.

Run its tests with `claude plugin test tools/claude`.

Try the plugin from this checkout with:

```bash
claude --plugin-dir ./tools/claude
```
