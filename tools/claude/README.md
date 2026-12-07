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

A row above the prompt, drawn by `hooks/band/register.tsx`. It refreshes after each turn, and
every minute while checks run.

| Part | What it shows or does |
| --- | --- |
| Branch chip | The branch, with a dot that is red on `main` or `master`. A tap shows or hides the details row below it, hidden by default |
| Decisions chip | Main row: picker questions you skipped, such as `2 decisions`. A tap opens a pane where each one has `Ask again` and `Drop` |
| Ahead count | Details row: commits ahead of the default branch |
| Diff scope chip | Details row: files and lines `gate` would review. Amber over 400 changed lines |
| PR and CI chip | `#12` or `!12` as a link, with the checks or the pipeline |
| Push button | Commits waiting for the remote, such as `2 to push`, beside a lock icon. A tap asks to push, and the lock opens green after your yes in this turn. The terminal writes `locked` and `open` |
| Buttons | `Gate`, `Open PR` (until the branch has a request), and `Draft` |

The `Draft` button opens a pane with the issue draft. The model fills it with the `show_draft`
tool right before it asks, so you read the whole draft while the picker is open.

The guards deny the tool call and say why:

- **Push guard:** holds `git push` until a picker answer starts with `Push`, you tap `Push`, or
  you type "push" in that turn. Pushes to `main` or `master` stay blocked after a yes.
- **Main guard:** blocks `git commit` on the default branch.
- **Tracker guard:** holds `gh issue`, `glab issue`, `acli jira`, `jira issue`, Jira REST
  writes, and the Jira write tools until a picker answer starts with `Create it` or `Post it`.
  One create per yes.

Run its tests with `claude plugin test tools/claude`.

Try the plugin from this checkout with:

```bash
claude --plugin-dir ./tools/claude
```
