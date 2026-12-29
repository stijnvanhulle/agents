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
- Guards on push, commit, and issue writes, with a Draft pane for issue drafts

## Guards

The guards load with the plugin from `hooks/guards/register.tsx` and have no switch of their
own. They draw nothing above the prompt.

The model fills the Draft pane with the `show_draft` tool right before it asks to create an
issue, so you read the whole draft while the picker is open.

The guards deny the tool call and say why. A yes lasts until the turn ends.

The push guard holds `git push`, and the GitHub and GitLab tools that write files to a branch,
until you say yes for that branch: a picker answer that starts with `Push`, or a message that
starts with "push". Pushes to the default branch, `main`, or `master` stay blocked after a yes.

The main guard blocks a commit, merge, cherry-pick, revert, or `git am` on the default branch.
It also holds a commit or push when it cannot read the branch.

The tracker guard holds `gh issue`, `glab issue`, issue writes through `gh api` and `glab api`,
`acli jira`, `jira issue`, Jira REST writes, and the Jira write tools. Each picker answer that
starts with `Create it` allows one create, and each `Post it` one comment or edit. Deletes,
transfers, and writes inside a loop or `xargs` stay held.

Run its tests with `claude plugin test tools/claude`.

Try the plugin from this checkout with:

```bash
claude --plugin-dir ./tools/claude
```
