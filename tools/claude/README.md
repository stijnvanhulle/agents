# Claude Code plugin

The `agents` plugin provides shared skills, rules, commands, the `gate` subagent, and
the `house` output style.

## Install

```bash
claude plugin marketplace add stijnvanhulle/agents
claude plugin install agents@stijnvanhulle
```

Restart Claude Code or run `/reload-plugins`.

Use `--scope project` to share the plugin with a repository or `--scope local` to install it
only for the current checkout.

## Included

- `/create-brain-note [owner/repo] [idea]` saves a recap or idea to a chosen GitHub repository.
- `/create-branch`
- `/create-changeset`
- `/create-issue`
- `/create-pr`
- Shared skills and convention rules. A session-start hook loads the always-on rules, and the
  `conventions` skill loads the file-scoped ones
- `gate` subagent
- `house` output style
- The agents band above the prompt, with a Draft pane and guards on push, commit, and issue
  writes

## Band

A row above the prompt, drawn by `hooks/band/register.tsx`, so the branch, its request, and
what waits on your yes stay in view. It reads git after each turn and every minute, and the
request again while its checks run. The band and its guards load with the plugin and have no
switch of their own.

| Part | What it shows or does |
| --- | --- |
| Branch chip | The branch, with a dot: green when clean, amber with uncommitted changes, red on the default branch, `main`, or `master`. A tap shows or hides the details row, hidden by default |
| Decisions chip | Picker questions you skipped, such as `2 decisions`. A tap opens a pane where each one has `Ask again` and `Drop` |
| Ahead count | Details row: commits ahead of the default branch |
| Diff scope chip | Details row: files and lines `gate` would review. Amber over 400 changed lines |
| PR and CI chip | Details row: `#12` or `!12` as a link, with the checks or the pipeline |
| Push button | Details row: commits waiting for the remote, such as `2 to push`, beside a lock icon. A tap is your yes to push that branch in this turn, and the lock opens green. The terminal writes `locked` and `open` |
| Buttons | `Deslop`, `Humanizer`, `Gate`, `Open PR` until the branch has a request, and `Draft` once a draft exists |

Hover the branch, the diff pill, or a button for a hint: why the dot has its color, what the diff
counts, and what the button does. The mobile app has no hover, so it shows no hints.

The `Draft` button opens a pane with the issue draft. The model fills it with the `show_draft`
tool right before it asks, so you read the whole draft while the picker is open.

The guards deny the tool call and say why. A yes lasts until the turn ends.

The push guard holds `git push`, and the GitHub and GitLab tools that write files to a branch,
until you say yes for that branch: a picker answer that starts with `Push`, a tap on the Push
button, or a message that starts with "push". Pushes to the default branch, `main`, or `master`
stay blocked after a yes.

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
