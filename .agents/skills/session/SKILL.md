---
name: session
description: Hands an independent task to its own session, or to a worktree-isolated subagent, with a brief that stands alone. Use when work splits into tasks that each end in their own branch or PR, or when asked to run something in parallel, in the background, or in a separate session.
---

# Session

Give one independent task its own session, so the user can open, steer, and review it apart from
this one.

Input: the independent tasks to hand off.

## 1. Decide what gets a session

A task gets a session when it ends in something of its own, such as a branch, a PR, or a report,
and a short brief is enough to start it. Keep the rest here: a question, a read, a handful of
edits, a part of the change you are making, and a check of your own work.

Start a session when the user asked for separate, parallel, or background work. Otherwise propose
it and wait, with the client's proposal card or the `ask` skill. When the client has its own rules
on starting or proposing a session, those rules win over this step.

## 2. Pick the tool

Use the first one the session has. Never call a tool that is not available.

| Tool | Client | What the user gets |
| --- | --- | --- |
| `start_session` | Claude Desktop | A session grouped under this one in the sidebar, which they can open and steer |
| A worktree-isolated subagent | Claude Code, Cursor | One summary when it finishes, and no way to steer it |
| None | | The tasks done here, one at a time, each on its own branch |

In Claude Desktop the tool is listed as `mcp__ccd_session__start_session`. Load it first when it
is deferred. Pass `use_worktree: true` and a `branch_name` slug for a session that writes code, so
it gets its own worktree and branch. The `background` field takes the brief's first part and
`prompt` takes the rest.

## 3. Write the brief

The new session knows only the brief. Write it for a reader who has not seen this conversation:

```md
Background: <the decisions made and the facts checked, so it redoes neither>

Task: <one sentence, then the user's request word for word when there is one>

Where: <the checkout, the files or folders, and the branch name from the `branch` skill>

Leave alone: <the files, branches, and actions that are off limits, such as merging a PR>

Done: <the result, the checks that pass, and where to stop>

Report: <the commit or PR link first, then what was not verified>
```

- One brief holds one task. A second task gets a second session.
- Two sessions never write the same files. Run them one after the other when they would.
- Put paths, commands, and identifiers in backticks, and copy them from their source.
- Keep secrets out of the brief, and say where the value lives instead.

## 4. Follow up

- A report is a claim. Read the diff or the result before you tell the user the task is done.
- Send a follow-up to the session that has the context, not to a new one. In Claude Desktop that
  is `SendMessage` with the session id.
- Wait for the report. Never poll for it and never predict it.
- A session pushes its branch and opens its PR or MR with the `create-pr` skill. It merges nothing
  and writes to no issue. Put those to the user here with the `ask` skill, one question each.

## Output

One row per session: its title, its branch, its state (running, done, or blocked), and the PR link
or "no PR". Link each session where the client can open it.
