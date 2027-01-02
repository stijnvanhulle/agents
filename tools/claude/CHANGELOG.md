# @stijnvanhulle/claude-plugin

## 2.22.0

### Minor Changes

- [#106](https://github.com/stijnvanhulle/agents/pull/106) [`def851d`](https://github.com/stijnvanhulle/agents/commit/def851d3b6e979e5d85bfe98d61a605412b366ef) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Opening a PR or MR needs no yes, and merging one now does.
  
  - Say yes to a merge with a picker answer such as `Merge it`, or by typing "merge the PR". Each yes merges one.
  - Confirm Linear issue writes the same way as GitHub, GitLab, and Jira ones.
  - Comment on and review a PR or MR without a question. Issue comments still ask.

## 2.21.1

### Patch Changes

- [#103](https://github.com/stijnvanhulle/agents/pull/103) [`2844c16`](https://github.com/stijnvanhulle/agents/commit/2844c16e271487e8ce2fb9013654c163aecce22e) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Issue edits ask with the verb of the change, such as `Move it`, instead of always `Post it`.
  
  - Answer `Post it` for a comment, `Update it` for fields, `Move it` for a status or sprint, `Close it`, or `Reopen it`.

## 2.21.0

### Minor Changes

- [#101](https://github.com/stijnvanhulle/agents/pull/101) [`6fd1097`](https://github.com/stijnvanhulle/agents/commit/6fd1097b30dae8eb0ebba871a8f8b6c2a81bb3fa) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The guard asks before a PR or MR opens, and a push to a feature branch needs no yes.
  
  - Say yes with a picker answer that starts with `Open`, or by typing "open the PR". Each yes opens one request.
  - Push commits to a feature branch without a question. Pushes to the default branch, `main`, or `master` stay blocked.
  - Expect `create-pr`, `backlog`, `session`, `gate`, and `deslop` to commit and push without a question, and to ask only before they open a request.

## 2.20.0

### Minor Changes

- [#99](https://github.com/stijnvanhulle/agents/pull/99) [`d564b1c`](https://github.com/stijnvanhulle/agents/commit/d564b1c9c8bfeaf4212792f663a0f181ae0cca8b) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents band is gone: no row of `Deslop`, `Humanizer`, `Gate`, and `Open PR` buttons above the prompt, and no Decisions pane for skipped picker questions. Run a skill with its slash entry, such as `/agents:gate`. The push, commit, and issue guards and the Draft pane stay.

## 2.19.0

### Minor Changes

- [#96](https://github.com/stijnvanhulle/agents/pull/96) [`3637022`](https://github.com/stijnvanhulle/agents/commit/36370226cb774579953e88175c7d8ec3651f97ef) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents band is one row of skill buttons: `Deslop`, `Humanizer`, `Gate`, and `Open PR`, plus `Draft` and the open decisions when they have something to show. The branch name, the details row, and the Push button are gone. Say yes to a push in the picker or by typing "push".

## 2.18.2

### Patch Changes

- [#94](https://github.com/stijnvanhulle/agents/pull/94) [`6a2baeb`](https://github.com/stijnvanhulle/agents/commit/6a2baebe416140aaf9e3c6f4c39e127740dc971f) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents band cuts a long folder or branch name with an ellipsis, so the buttons on the right stay visible.

## 2.18.1

### Patch Changes

- [#88](https://github.com/stijnvanhulle/agents/pull/88) [`73e140c`](https://github.com/stijnvanhulle/agents/commit/73e140c9cb7915e65ff94f1bceaebda4a251df9c) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents band's details row starts under the branch name instead of left of the status dot.

- [#92](https://github.com/stijnvanhulle/agents/pull/92) [`b539dcd`](https://github.com/stijnvanhulle/agents/commit/b539dcd8a46846ee68e0bc2baf8fa8425607560d) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents band's details row starts under the first letter of the branch name, not a few pixels past it.

- [#90](https://github.com/stijnvanhulle/agents/pull/90) [`c8e34a5`](https://github.com/stijnvanhulle/agents/commit/c8e34a5b504428b858fc21e0814a0948b189d790) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents band's diff chip is a filled pill, so it no longer stands three lines tall.

- [#91](https://github.com/stijnvanhulle/agents/pull/91) [`1e61d77`](https://github.com/stijnvanhulle/agents/commit/1e61d7703d48a07d302d13d882f2f253d842e241) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents band no longer draws hover hints, since the desktop never showed them, and its diff chip has no border or fill.

- [#91](https://github.com/stijnvanhulle/agents/pull/91) [`1e61d77`](https://github.com/stijnvanhulle/agents/commit/1e61d7703d48a07d302d13d882f2f253d842e241) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - `create-pr` reuses an open request for the same work instead of opening a new one.

- [#93](https://github.com/stijnvanhulle/agents/pull/93) [`a81870e`](https://github.com/stijnvanhulle/agents/commit/a81870eb32be192efff393fc1b75d90ebd56c8df) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The house style asks for the picker when its last `Next` line asks the user to decide, instead of ending on a sentence.

## 2.18.0

### Minor Changes

- [#87](https://github.com/stijnvanhulle/agents/pull/87) [`8b12b31`](https://github.com/stijnvanhulle/agents/commit/8b12b3168a9a9cea0d6f9c119310f17fc069a344) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Four `/create-*` commands are gone, and `/create-pr` is now a skill of its own.
  
  - Run `/agents:branch`, `/agents:changeset`, `/agents:issue`, and `/agents:brain-note` in place of the matching `/create-*` commands.
  - Keep running `/agents:create-pr`, which now holds the Open PR steps, while `gate` only reviews.

- [#84](https://github.com/stijnvanhulle/agents/pull/84) [`cd9d759`](https://github.com/stijnvanhulle/agents/commit/cd9d759492e088e24ee54e819dd90f52e6effc9a) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Skills now end by proposing the next one, so Claude Code moves from `deslop` to `humanizer` to `changeset` to `create-pr`.
  
  - `conventions`, `jsdoc`, `deslop`, `humanizer`, `documentation`, `changeset`, `issue`, and `tech-debt` each name what to run next.

- [#86](https://github.com/stijnvanhulle/agents/pull/86) [`f4f1e0e`](https://github.com/stijnvanhulle/agents/commit/f4f1e0e21aab49693b80ed7a1d4f386caf165a99) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Every skill now has one shape, an `Input:` line, numbered steps, and `## Output`, and `pnpm agent-files` checks it.
  
  - Show an argument hint in the Claude Code menu for 13 skills, such as `/deslop [file or path] [in folder]`.
  - Hide the `git`, `github`, and `gitlab` helper skills from the menu, and let `git` run its read-only commands without a prompt.
  - Point `humanizer`, `documentation`, `jsdoc`, and `conventions` at their neighbor skill in their descriptions.

## 2.17.0

### Minor Changes

- [#83](https://github.com/stijnvanhulle/agents/pull/83) [`0c6ef49`](https://github.com/stijnvanhulle/agents/commit/0c6ef49a6217eae504bd687765c03e3c3a38c020) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - A new `git` skill picks the diff a skill audits, and `gate`, `deslop`, `humanizer`, `documentation`, `jsdoc`, and `conventions` use it.
  
  - With no file named, they check the uncommitted changes, or the branch against the default branch on a clean tree.
  - `deslop` no longer audits the whole branch plus the uncommitted changes.

### Patch Changes

- [#82](https://github.com/stijnvanhulle/agents/pull/82) [`fdc1a70`](https://github.com/stijnvanhulle/agents/commit/fdc1a7032525ef1c00836ec49b819dbddf7c7f47) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents band adds `Deslop` and `Humanizer` buttons, left of `Gate`, that run those skills on the folder it follows.

- [#79](https://github.com/stijnvanhulle/agents/pull/79) [`253ac69`](https://github.com/stijnvanhulle/agents/commit/253ac69f00231782f54c946153c77684291ef75b) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents band's details row lines up with the branch instead of starting two columns in.

- [#79](https://github.com/stijnvanhulle/agents/pull/79) [`0b216c9`](https://github.com/stijnvanhulle/agents/commit/0b216c9a1e0c1416168fc7d361e451eb1247c04f) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Hovering the agents band's branch, diff pill, or buttons shows a hint: why the dot has its color, what the diff counts, and what `Gate`, `Open PR`, `Draft`, and `Push` do.

- [#81](https://github.com/stijnvanhulle/agents/pull/81) [`c253a6c`](https://github.com/stijnvanhulle/agents/commit/c253a6c67dba89d34e9392b7b0b2b8e35dd9bd3c) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Every Claude Code session loads about 125 fewer tokens, and `ask` groups up to 10 questions per picker call.
  
  - Moves the `github` skill's MCP tools to `references/mcp.md`, so a `gh` run loads 268 fewer tokens.
  - Trims repeated text from `gate`, `deslop`, `issue`, `gitlab`, the `gate` subagent, and three rules.
  - Puts picker previews in a fenced `diff`, so `-` and `+` lines no longer render as bullets.

## 2.16.2

### Patch Changes

- [#75](https://github.com/stijnvanhulle/agents/pull/75) [`c2433d3`](https://github.com/stijnvanhulle/agents/commit/c2433d394aaa0ef90e5d97797d5d51515e57db27) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents band follows the worktree the agent commits or pushes in, and runs Gate and Open PR there.

- [#76](https://github.com/stijnvanhulle/agents/pull/76) [`4ad7110`](https://github.com/stijnvanhulle/agents/commit/4ad7110a74bbf434008bec227a57f777fcee8701) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Skills ask clearer questions and handle repos on another host or test runner.

## 2.16.1

### Patch Changes

- [#73](https://github.com/stijnvanhulle/agents/pull/73) [`838679a`](https://github.com/stijnvanhulle/agents/commit/838679a20f58232b570add17a1a33f9eddcbbcd9) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The push guard lets a confirmed push through when the command redirects its output, such as with `2>&1`.

- [#72](https://github.com/stijnvanhulle/agents/pull/72) [`ff41ae5`](https://github.com/stijnvanhulle/agents/commit/ff41ae5ed7dd0ee49de53fe628219a24b0381ca9) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Every Claude Code session loads about 440 fewer tokens, and opening a pull request loads 1,350 fewer.
  
  - `gate` reads its Review mode from `references/review.md` only when it reviews.
  - The `user-questions` rule, the `house` style, and six descriptions drop text the `ask` skill and skill bodies already hold.
  - A `gate` review lists only the Open PR steps that fail, then one line for the rest.
  
  ```diff
  - | Branch | pass |
  - | Changeset | fail: none for `@scope/core` |
  + | Changeset | fail: none for `@scope/core` |
  + Branch, checks, commits, body, push, and CI pass.
  ```

## 2.16.0

### Minor Changes

- [#70](https://github.com/stijnvanhulle/agents/pull/70) [`972eb50`](https://github.com/stijnvanhulle/agents/commit/972eb50a87ac3ffd6ff871f81281bcd1978fd23e) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Claude Code gets an agents band above the prompt, with a Draft pane and guards on push, commit, and issue writes.
  
  - Shows the branch, what `gate` would review, and the branch's pull request or merge request as a link with its checks, on a second row that a tap on the branch shows or hides.
  - Adds `Gate`, `Open PR`, and `Draft` buttons, plus a `Push` button that shows what waits, with a lock icon until you say yes.
  - Adds a `show_draft` tool that puts an issue draft in a pane while the picker asks.
  - Counts picker questions you skipped in a decisions chip, with a pane to ask one again or drop it.
  - Holds `git push` and the tools that write files to a branch until you say yes for that branch in that turn, and blocks pushes to the default branch, `main`, or `master` even after a yes.
  - Blocks commits, merges, cherry-picks, and reverts on the default branch.
  - Holds issue creates and comments on GitHub, GitLab, and Jira until you confirm the draft: one create per `Create it`, one comment or edit per `Post it`. Deletes, transfers, and writes in a loop stay held.

- [#70](https://github.com/stijnvanhulle/agents/pull/70) [`8451f56`](https://github.com/stijnvanhulle/agents/commit/8451f56440428c840d83d7ea3cd5bb462d7e42f9) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Rename the `review` skill to `gate`, and have it review the smallest diff first.
  
  - Reviews a request's diff, the uncommitted changes, or the branch against `main`, whichever matches first.
  - Reads whole files only when you ask for a full review, and judges only the lines the diff changes.
  - Renames Ship mode to Open PR, and points `/create-pr`, `backlog`, `branch`, `deslop`, and `tech-debt` at the new names.
  - Renames the `code-reviewer` subagent to `gate` for Claude Code and Cursor, and has it review the same scope.
  
  ```diff
  - $agents:review [#12](https://github.com/stijnvanhulle/agents/issues/12)
  + $agents:gate [#12](https://github.com/stijnvanhulle/agents/issues/12)
  - @agent-agents:code-reviewer
  + @agent-agents:gate
  ```

- [#70](https://github.com/stijnvanhulle/agents/pull/70) [`c6c0d74`](https://github.com/stijnvanhulle/agents/commit/c6c0d74e78dcb72c907c065ef200544c51c8138b) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The `issue` skill and `/create-issue` show the whole draft and ask before anything reaches the tracker.
  
  - Runs `humanizer` over the title and body before you see the draft.
  - Checks the title on its own, so it says what is wrong or what changes.
  - Adds Jira notes on `contentFormat`, collapsed sections, and comments that cannot be deleted.
  
  ```diff
  - Implement WebOTP
  + Login page does not let the browser fill in the emailed code
  ```

- [#70](https://github.com/stijnvanhulle/agents/pull/70) [`ba70a47`](https://github.com/stijnvanhulle/agents/commit/ba70a47cf6e7bee1cecc45a31807be5d738b1b21) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Replies write a pull request, merge request, or issue number as a link to its page.
  
  - The `github` and `gitlab` skills take the address from `gh` and `glab` output, so a self-hosted host works too.
  
  ```diff
  - [#65](https://github.com/stijnvanhulle/agents/issues/65)
  + [#65](https://github.com/owner/repo/pull/65)
  - !65
  + [!65](https://gitlab.com/group/project/-/merge_requests/65)
  ```

- [#70](https://github.com/stijnvanhulle/agents/pull/70) [`5baa554`](https://github.com/stijnvanhulle/agents/commit/5baa554be23cb1268f566397d362bf56063e8dfa) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Add the `session` skill, which hands an independent task to its own session with a brief that stands alone.
  
  - Starts a session grouped under the current one in Claude Desktop, and a worktree-isolated subagent in Claude Code and Cursor.
  - Gives the brief six parts: background, task, where, leave alone, done, and report.
  - `backlog` hands each confirmed issue to its own session through this skill.

## 2.15.0

### Minor Changes

- [#63](https://github.com/stijnvanhulle/agents/pull/63) [`f09bd17`](https://github.com/stijnvanhulle/agents/commit/f09bd178817ee6d7e16721173faa5868f295485a) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The `typescript` rule gains a Breathing room group that says where blank lines go, and the `testing`, `vue`, and `react` rules group their code the same way.
  
  - Group a function body into steps, with one blank line between steps.
  - Keep consecutive `const` lines, consecutive calls, a `const` with the `if` that checks it, and one-line guards together.
  - Put a blank line after a multi-line block, after the imports, around every function and class, and between class methods.
  - Put a blank line between test cases and before the first `expect` of a case.
  - Group a Vue script by state, `computed`, and functions, and order a React component by hooks and derived values, effects, and handlers.
  
  ```diff
    const config = await readConfig(path)
    const files = await generate(config)
  +
    await clean(config.output)
    await write(files)
  +
    return files
  ```

## 2.14.0

### Minor Changes

- [#61](https://github.com/stijnvanhulle/agents/pull/61) [`3b25f4f`](https://github.com/stijnvanhulle/agents/commit/3b25f4f9cedc3d210a103005e0bdbc061afc52b4) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Split the `code-style` rule into `typescript`, `vue`, and `react` rules, with an Avoid and Prefer pair per rule in `examples/`.
  
  ```diff
  - .agents/skills/conventions/rules/code-style.md
  + .agents/skills/conventions/rules/typescript.md
  + .agents/skills/conventions/rules/vue.md
  + .agents/skills/conventions/rules/react.md
  + .agents/skills/conventions/examples/
  ```
  
  - A rule file is a short index, and the pairs load per construct, so a session reads only what it touches.
  - `deslop` checks the matching rules during its audit, and `ask` blocks drop the mark and number.
  - The rules gain habits the Kubb repos already follow, and `testing` becomes an index with pairs too.

### Patch Changes

- [#61](https://github.com/stijnvanhulle/agents/pull/61) [`fd15189`](https://github.com/stijnvanhulle/agents/commit/fd15189f98f5dad757e8195bf80abfd32d56f292) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Give replies and `ask` decision blocks more structure: headings, numbered options, and a rule between parts.
  
  ```diff
  - **Hook context JSDoc** · should fix
  + ### 1. Hook context JSDoc
  +
  + - **Severity:** should fix
  ```
  
  - In `house`, a label with a list, a table, or a visual under it becomes a `###` heading.
  - An `ask` block lists its options as a numbered list in picker order.

## 2.13.0

### Minor Changes

- [#59](https://github.com/stijnvanhulle/agents/pull/59) [`12c2c66`](https://github.com/stijnvanhulle/agents/commit/12c2c66a1899d9d535187caafe243f0e7fe72206) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Make `ask` questions in `review` and `deslop` easier to judge: detail blocks first, plain questions, and options that name the change.
  
  - Shows one stacked block per decision before the picker, so it reads on a phone: name, place, problem, why it needs to change, and options.
  - Writes questions in everyday words, without finding ids or line numbers.
  - Offers concrete fixes such as `Reword the JSDoc` instead of `Fix`, with the cost of each.

- [#59](https://github.com/stijnvanhulle/agents/pull/59) [`bf3dd9d`](https://github.com/stijnvanhulle/agents/commit/bf3dd9d231d70c245e76f84c720330d17796198c) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Make the `house` reply style easier to scan: a bold verdict word, fixed labels, text visuals, and the client's own tools.
  
  - Opens each reply with a verdict such as `**Fixed.**`, then `**Changed**`, `**Check**`, `**Not checked**`, and `**Next**`.
  - Draws text visuals from 2 parts up, at most 40 columns wide: flows, file trees, and a `diff` per code change.
  - Caps prose at 60 words, and uses the picker, the task list, and plan mode before writing them as text.

## 2.12.1

### Patch Changes

- [#57](https://github.com/stijnvanhulle/agents/pull/57) [`f64d7c6`](https://github.com/stijnvanhulle/agents/commit/f64d7c69fe8a7db02cc70477b222aaa1714cd546) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Make the `changeset` skill write shorter notes built from bullets and `diff` fences.
  
  - Caps the headline at 20 words, the bullets at three, and the body at ten lines.
  - Requires a `diff` fence when config or output changes, and never a paragraph after the headline.

## 2.12.0

### Minor Changes

- [#55](https://github.com/stijnvanhulle/agents/pull/55) [`8b9597b`](https://github.com/stijnvanhulle/agents/commit/8b9597be6e82e04847e41110e791b8507d56eb24) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Add the `tech-debt` skill, which audits a whole codebase and publishes the findings as a page, such as a Claude artifact.
  
  - Cites `path:line` for every finding, with a severity and an effort estimate.
  - Lists the calls that look bad but are fine, and the open questions for the maintainer.
  - Writes `TECH_DEBT_AUDIT.md` instead when the client has no page tool.
  - Updates an earlier audit in place, marking findings `RESOLVED` or `NEW`.

## 2.11.0

### Minor Changes

- [#52](https://github.com/stijnvanhulle/agents/pull/52) [`0a309d9`](https://github.com/stijnvanhulle/agents/commit/0a309d92467ba0b989d1f631d2d9d99dd9640714) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Rename the `create-brain-note` skill to `brain-note`, so it no longer collides with the `/create-brain-note` command.
  
  ```diff
  - $agents:create-brain-note owner/repo
  + $agents:brain-note owner/repo
  ```

- [#52](https://github.com/stijnvanhulle/agents/pull/52) [`a588122`](https://github.com/stijnvanhulle/agents/commit/a588122c01a5c8c3f43b045faef11de9c4ec438f) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Claude Code now loads the plain-language, security, USA English, and user-questions rules at session start, through a plugin hook.

### Patch Changes

- [#52](https://github.com/stijnvanhulle/agents/pull/52) [`3bb423f`](https://github.com/stijnvanhulle/agents/commit/3bb423fe2bd43b0e4eb006507ea39f92aa917663) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Settle which `house` rule owns the first line of a reply, and narrow the `deslop`, `issue`, and `backlog` triggers so one skill answers each request.
  
  - Let a skill's Output section override the `house` first-line, last-line, list, and one-issue rules.
  - Offer the `jsdoc` skill in every session, not only when a TypeScript file is open.

- [#52](https://github.com/stijnvanhulle/agents/pull/52) [`3bb423f`](https://github.com/stijnvanhulle/agents/commit/3bb423fe2bd43b0e4eb006507ea39f92aa917663) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The `house` style draws visuals with the client's inline visual tool when the session has one, such as Claude's inline visuals, and falls back to Mermaid only in clients without one.
  
  - Fix the `review` skill's frontmatter, which strict YAML loaders rejected.
  - Stop `branch` and `backlog` from tracking `origin/main`, and drop the `git pull --ff-only` in `review` that failed before the first push.
  - Run the `conventions` rules in the `code-reviewer` subagent instead of a hardcoded subset.
  - Post inline review findings with `gh api` and `glab mr note create`, and triage with `gh issue edit`.
  - Read the text after a Cursor command instead of `$1`, which Cursor does not fill in.

## 2.10.0

### Minor Changes

- [#48](https://github.com/stijnvanhulle/agents/pull/48) [`0743ecf`](https://github.com/stijnvanhulle/agents/commit/0743ecf83b64d25a6aef8f083ef5381f7bf96769) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Cursor now gets the `house` style as an always-on rule, and Codex as the `house` skill. To apply it to every Codex reply, add `Follow the $agents:house skill for every reply.` to `~/.codex/AGENTS.md`.

- [#48](https://github.com/stijnvanhulle/agents/pull/48) [`690e0d1`](https://github.com/stijnvanhulle/agents/commit/690e0d194d05c49253085fddf75ec8a9413c9fc4) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The `house` style shows more answers as a visual: a flowchart, sequence diagram, table, status strip, or chart whenever a reply has 3 or more steps, parts, states, or numbers. Visuals render inline where the client can, and as Mermaid or a markdown table otherwise.

## 2.9.0

### Minor Changes

- [#46](https://github.com/stijnvanhulle/agents/pull/46) [`2769c78`](https://github.com/stijnvanhulle/agents/commit/2769c78d1cb752ccb010e36f9ee9d14d5bf3e0ba) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Merge the `plan` and `diagrams-first` output styles into `house`. Replies now lead with the next action, use a Mermaid diagram when the answer has a shape, and state the size of fixes and plans. Plans, comparisons, and answers with several diagrams end with an offer to make a page (a Claude artifact, or the equivalent in Cursor or Codex). If you selected `plan` or `diagrams-first`, switch to `house`.

## 2.8.1

### Patch Changes

- [#43](https://github.com/stijnvanhulle/agents/pull/43) [`7ee2b6a`](https://github.com/stijnvanhulle/agents/commit/7ee2b6a06497d364df199ed4ec410e0b5c9e6266) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - `humanizer` and `deslop` flag docs that explain internals the reader does not act on, such as which package bundles a dependency, and delete the sentence instead of rewording it.

## 2.8.0

### Minor Changes

- [#41](https://github.com/stijnvanhulle/agents/pull/41) [`c625159`](https://github.com/stijnvanhulle/agents/commit/c625159b5b139dadd6ce2af0a33cbf41d3a8db0a) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Rename the `pr` skill to `review` and give it a review mode for a GitHub pull request or GitLab merge request.
  
  - Give it a number or URL, or nothing for the current branch. It reads the request with `gh` or
    `glab`, checks out the branch, and runs the `conventions`, `deslop`, `jsdoc`, `humanizer`, and
    `documentation` passes plus the ship steps as checks, through the `code-reviewer` subagent in
    Claude Code and Cursor.
  - It then asks per finding whether to comment, fix, or skip, and asks for the verdict: comment,
    request changes, approve, or close. Nothing is posted, edited, or closed without an answer.
  - The former `pr` steps are unchanged and now sit under a Ship heading. `/create-pr` and the
    `backlog` and `branch` skills point at that mode.
  - New `github` and `gitlab` skills hold the `gh`, `glab`, and GitHub MCP commands. `review`,
    `issue`, `branch`, and `backlog` point at them instead of carrying the commands, so a tracker
    such as Linear can be added as one more skill.
  - The `code-reviewer` subagent now takes a diff file and returns its findings to the caller
    instead of trying to ask the user itself.

## 2.7.4

### Patch Changes

- [#36](https://github.com/stijnvanhulle/agents/pull/36) [`96dc927`](https://github.com/stijnvanhulle/agents/commit/96dc927a8fd2f80ee5e9398acd5bda7b24c21f22) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - `ask` now shows a bulleted summary, one bullet per decision, before the picker instead of a prose paragraph.

- [#38](https://github.com/stijnvanhulle/agents/pull/38) [`7af483f`](https://github.com/stijnvanhulle/agents/commit/7af483fcd5009f0115a3ddfbe5cb6c654452f6e4) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Skills and convention rules say the same with fewer words, and fix the ask, deslop, pr, and changeset mistakes seen in recent sessions.
  
  - `ask` and the `user-questions` rule put the bullet summary in the same reply as the picker, give every item its own single-select question, and never offer `All`, `None`, or `Apply both`.
  - `deslop` leaves fixes uncommitted and asks before committing, pushing, or opening a stacked PR.
  - `pr` keeps a branch the session assigns, such as `claude/<name>`, instead of renaming it.
  - `changeset` recommends the bump the repo's changelog history gives the same kind of change.
  - `humanizer` fixes tells in place in text the agent wrote in the same task.

## 2.7.3

### Patch Changes

- [#34](https://github.com/stijnvanhulle/agents/pull/34) [`6b115e1`](https://github.com/stijnvanhulle/agents/commit/6b115e17c02b6eeec416f4461e4489e1322b6e70) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - `deslop` now lists its findings as bullet points, one per finding, instead of a prose summary.

## 2.7.2

### Patch Changes

- [#32](https://github.com/stijnvanhulle/agents/pull/32) [`c070ab4`](https://github.com/stijnvanhulle/agents/commit/c070ab4a121f130bb9f6c88b9e1656bb21e8bb30) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The `jsdoc` skill loads on its own in Claude Code when you work on `.ts` or `.tsx` files, including in projects that install the plugin.

## 2.7.1

### Patch Changes

- [#30](https://github.com/stijnvanhulle/agents/pull/30) [`b995cff`](https://github.com/stijnvanhulle/agents/commit/b995cff6202c1c4f285b1b6014753fba57f11343) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The JSDoc rule and skill now show that the description goes on its own line inside a multi-line block.

## 2.7.0

### Minor Changes

- [#28](https://github.com/stijnvanhulle/agents/pull/28) [`0630614`](https://github.com/stijnvanhulle/agents/commit/0630614be5359749624c9c577c93ea82b5561ac8) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Every skill shares one layout and states what it produces, so a run loads less text and returns a shorter result.
  
  - Follow numbered steps, an `Output` section, and a `References` table in every skill.
  - Trigger skills from the requests their descriptions now name.
  - Load one `humanizer` pattern file instead of five.
  - Load Nuxt Content and blog guidance in `documentation` only for that kind of page.
  - Prefer `const` with a ternary or a returning function over a reassigned `let` in `code-style`.
  
  ```diff
  - let test = true
  - if (allowed) {
  -   test = false
  - }
  + const test = !allowed
  ```

### Patch Changes

- [#28](https://github.com/stijnvanhulle/agents/pull/28) [`9e743d1`](https://github.com/stijnvanhulle/agents/commit/9e743d1c4d8539a1c09d8ff287615a1fa0ded861) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Questions from `ask` and `deslop` now read on their own, including on mobile where the picker hides the chat.
  
  - Summarize each decision in chat before the picker opens.
  - Name the subject in every question instead of a number.
  - Ask one question per finding with `Apply` and `Skip` options.
  - Mark the best option `(Recommended)` in every client.
  
  ```diff
  - All (1-7) (Recommended)
  - Real fixes only (1-3)
  + Unused `enabled` flag in Studio?    Apply (Recommended) / Skip
  + Duplicated 402 logic in billing.ts? Apply (Recommended) / Skip
  ```

## 2.6.1

### Patch Changes

- [#24](https://github.com/stijnvanhulle/agents/pull/24) [`99c7fe6`](https://github.com/stijnvanhulle/agents/commit/99c7fe61622a46d3089aea8046236048401d7a99) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - `pr` stops before pushing when an earlier step did not run, instead of leaving it to the PR body.
  
  - Asks to load the skill before the first commit when you open a PR.
  - Renames an unpushed branch whose name does not match the `branch` shape.
  - Splits an existing commit that mixes changes before the first push.
  - Runs the check scripts from the repo root so they cover the whole workspace.

## 2.6.0

### Minor Changes

- [#21](https://github.com/stijnvanhulle/agents/pull/21) [`c7fefa4`](https://github.com/stijnvanhulle/agents/commit/c7fefa4ff6d26a2c4e19fa4dfe65722dfd7b39f9) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Tighten existing skills. `humanizer` gains a structure reference covering history in the deliverable, vague referents, remembered numbers, count anchors, and how to write instructions a person or agent acts on. `deslop` adds a deletion test for new modules, `pr` asks you to match recent PRs, and the `plain-language` rule and the code reviewer name referents and leave out history. The Claude Code package now ships an empty Cursor manifest, so Cursor no longer lists every skill twice when both plugins are installed.

### Patch Changes

- [#21](https://github.com/stijnvanhulle/agents/pull/21) [`c7fefa4`](https://github.com/stijnvanhulle/agents/commit/c7fefa4ff6d26a2c4e19fa4dfe65722dfd7b39f9) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Cut repeated text from the skills and fix wording. The `user-questions` rule and the `code-reviewer` subagent no longer restate the `ask`, `deslop`, and `jsdoc` content, and the Related skills tables keep only hand-off rows. `documentation` and `changelog` now say their VitePress sections apply only to repos with a VitePress docs site, with neutral examples and no invented percentages. `pr` now runs the scripts a repo defines and works without a pull request template. `AGENTS.md` no longer carries a generated copy of every skill description. `pr` and `backlog` now ask through the `ask` skill before any push, and the `ask` skill covers any question with discrete answers. The `ask` skill now says to ask before the step the answer decides and to stop when a question is skipped, and `changeset` writes no file until the bump is known. `create-brain-note` asks for the repository as free text and never offers a guessed name.

## 2.5.0

### Minor Changes

- [#19](https://github.com/stijnvanhulle/agents/pull/19) [`cdec4e4`](https://github.com/stijnvanhulle/agents/commit/cdec4e4d715ddd73914e644e67c333e9ddcd546b) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Tighten the code-style rule: never write `else` or `else if`, return early from a guard clause instead. A one-level ternary is the only inline conditional. The `deslop` skill and the code reviewer flag any `else` they find.

## 2.4.0

### Minor Changes

- [#15](https://github.com/stijnvanhulle/agents/pull/15) [`658b42d`](https://github.com/stijnvanhulle/agents/commit/658b42dbd0dd7f12abb91bf260a359f426c1722d) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Add `/create-brain-note` for Claude Code and Cursor and a matching Codex skill to save a recap or idea to a GitHub repository you choose.
  
  ```text
  /create-brain-note
  /create-brain-note stijnvanhulle/brain an idea to revisit
  $agents:create-brain-note stijnvanhulle/brain an idea to revisit
  ```

## 2.3.0

### Minor Changes

- [#12](https://github.com/stijnvanhulle/agents/pull/12) [`4b13439`](https://github.com/stijnvanhulle/agents/commit/4b13439b8b1aa6f0a25f8a7299c487a460d3be52) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The agents plugin now rechecks accepted edits against project rules and supports Paseo's native question picker.

## 2.2.0

### Minor Changes

- [#7](https://github.com/stijnvanhulle/agents/pull/7) [`2154952`](https://github.com/stijnvanhulle/agents/commit/2154952b90ac6e338984e725600ee37cd014fa81) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Use Codex's `request_user_input` picker instead of dropping to a lettered list.
  
  - Adds `request_user_input` to the `ask` skill's tool table and the `user-questions` rule.
  - Records the limits Codex enforces: three questions, three options, no multiple selection, and
    an `Other` option it appends itself.
  - Notes that Default mode needs the `default_mode_request_user_input` flag and that a subagent
    cannot call the tool, so those sessions still get the lettered list.

- [#7](https://github.com/stijnvanhulle/agents/pull/7) [`60e7814`](https://github.com/stijnvanhulle/agents/commit/60e78140ff4bc8fb70fde2168f00439a846f5b02) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Ask one question per independent decision instead of collapsing a list into grouped options.
  
  - Limits batching in the `ask` skill to answers that settle a single decision.
  - Lets a review with seven findings offer a question per finding, so you can accept some and
    reject others without typing into `Other`.

## 2.1.0

### Minor Changes

- [#5](https://github.com/stijnvanhulle/agents/pull/5) [`efc9b6e`](https://github.com/stijnvanhulle/agents/commit/efc9b6e4b6a0d0dbee5f85df2ede51068c09e31c) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Ship convention rules with the Claude plugin so consuming repos do not need a local `.claude/rules` copy.

## 2.0.0

### Major Changes

- [#1](https://github.com/stijnvanhulle/agents/pull/1) [`d604e5d`](https://github.com/stijnvanhulle/agents/commit/d604e5d61e1a1b4662e318256133058fcf8317b1) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Install the shared development workflows from `stijnvanhulle/agents` under the new `agents`
  plugin name.
  
  - Move skills, rules, commands, subagents, and output styles out of the monorepo template.
  - Install with `agents@stijnvanhulle` instead of `toolkit@stijnvanhulle`.
  - Create versioned GitHub Releases without publishing packages to npm.

## 1.1.0

### Minor Changes

- [#229](https://github.com/stijnvanhulle/template/pull/229) [`a257779`](https://github.com/stijnvanhulle/template/commit/a257779fce73ecd4dd9d4ecb256ede3d48a9690f) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Drop the `backlog`, `deslop`, and `humanizer` commands, which showed up twice in the slash menu next to the skills of the same name.
  
  - Reach all three through their skills, which the slash menu already lists.
  - Keep the four `create-*` commands, and stop on the `ask` skill instead of guessing a bump,
    tracker, type, or dirty working tree.
  - Remove the Gemini CLI and OpenCode integrations. The toolkit now supports Claude Code,
    Cursor, and Codex.

## 1.0.0

### Major Changes

- [#226](https://github.com/stijnvanhulle/template/pull/226) [`e0639c2`](https://github.com/stijnvanhulle/template/commit/e0639c2936bad332a9fd7d95aa80bca796a85bab) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Fold the `ponytail` skill and its `/ponytail` command into `deslop`, so one skill and one
  `/deslop` command run both checks in a single pass.
  
  - Runs the reuse-first decision ladder (over-engineering: unneeded deps, wrappers, config)
    alongside the existing AI style-tell checklist (needless comments, defensive checks, `any`
    casts).
  - Lists every finding with the file, what it violates, and the proposed fix, then asks before
    changing anything, using a native picker where the client has one and a lettered list
    otherwise. `deslop` used to apply its fixes directly; it now asks first, matching how
    `ponytail` already worked.
  - Applies only the findings you confirm.
  
  To upgrade, run `/deslop` where you used to run `/ponytail`.

### Minor Changes

- [#226](https://github.com/stijnvanhulle/template/pull/226) [`e0639c2`](https://github.com/stijnvanhulle/template/commit/e0639c2936bad332a9fd7d95aa80bca796a85bab) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The `user-questions` rule now says to always reach for the native picker (`AskUserQuestion` or
  a client's equivalent) when a task is blocked on information only the user can supply, instead
  of reserving it for a fixed-choice fork.
  
  - Covers open-ended requests too: offer your best-guess options and let `Other` carry the real
    answer, rather than falling back to a plain question.
  - The one carve-out is a secret or credential (an API key, a token, a password), which stays a
    plain question and is never echoed back or offered as a guessable option.

- [#226](https://github.com/stijnvanhulle/template/pull/226) [`e0639c2`](https://github.com/stijnvanhulle/template/commit/e0639c2936bad332a9fd7d95aa80bca796a85bab) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - `code-reviewer` now folds `deslop`'s reuse-first ladder and AI style tells, `jsdoc`'s
  conventions, `humanizer`'s pattern list, and `documentation`'s style guide into its review, in
  that order, then asks which findings to hand off for fixing.
  
  - Stays read-only: it reports findings by these skills' criteria instead of applying their
    fixes, then follows the `user-questions` rule to ask which of `deslop`, `jsdoc`, `humanizer`,
    or `documentation` you want run next.
  - A pass with nothing in its category (no exported symbols touched, no prose changed) is
    skipped rather than forced.

- [#226](https://github.com/stijnvanhulle/template/pull/226) [`e0639c2`](https://github.com/stijnvanhulle/template/commit/e0639c2936bad332a9fd7d95aa80bca796a85bab) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - `deslop` now runs the `humanizer` pattern list as a third pass over any changed README, doc,
  comment block, or other user-facing markdown in the diff, alongside its existing reuse-first
  ladder and code style-tell checks.
  
  - One `/deslop` run now covers over-engineering, code style tells, and AI writing tells in
    prose, instead of needing a separate `/humanizer` pass for prose changes.
  - `humanizer` still works standalone for prose review outside a code diff.

### Patch Changes

- [#226](https://github.com/stijnvanhulle/template/pull/226) [`e0639c2`](https://github.com/stijnvanhulle/template/commit/e0639c2936bad332a9fd7d95aa80bca796a85bab) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Cut the token cost of the `jsdoc` and `pr` skills without dropping any guidance.
  
  - Moved the `jsdoc` skill's full `@example` gallery and documentation patterns into
    `references/examples.md`, so the default load only carries the tag tables, guidelines, and tag
    order.
  - Shortened the `jsdoc` skill's frontmatter description, since it stays in context in every
    `<skills>` listing whether or not the skill loads.
  - Tightened repetitive prose across the `pr` skill's steps, keeping every check and guardrail.

## 0.6.0

### Minor Changes

- [#223](https://github.com/stijnvanhulle/template/pull/223) [`2a33c3c`](https://github.com/stijnvanhulle/template/commit/2a33c3c271c1d56d42a58a8126831c16fab5675f) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The `issue` skill now files Jira tickets alongside GitHub issues, and its templates move into the
  skill itself.
  
  - Adds a story, bug, and epic template for Jira, using `createJiraIssue`, `editJiraIssue`, and
    `searchJiraIssuesUsingJql`.
  - Adds a "pick the tracker" table so the skill routes GitHub issues and Jira tickets to the right
    template.
  - Moves the GitHub bug and feature bodies from `.github/ISSUE_TEMPLATE/` into
    `.agents/skills/issue/templates/`, so every consuming repo gets a body shape even without its
    own issue forms.

- [#223](https://github.com/stijnvanhulle/template/pull/223) [`2a33c3c`](https://github.com/stijnvanhulle/template/commit/2a33c3c271c1d56d42a58a8126831c16fab5675f) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Adds a `user-questions` convention rule so every skill asks the user a short, concrete question
  instead of an open paragraph when a task has a few known paths.
  
  - Uses the native multiple-choice tool (`AskUserQuestion` in Claude Code and Claude Desktop)
    where the client supports it, and falls back to a lettered list in plain text for Codex,
    Cursor, Gemini CLI, and OpenCode.
  - Applies to every request, alongside `plain-language`, `security`, and `usa-english`.
  - Updates the `backlog` skill's per-issue confirmation to point at the fallback for clients
    without a native picker.

## 0.5.0

### Minor Changes

- [#217](https://github.com/stijnvanhulle/template/pull/217) [`586ad8c`](https://github.com/stijnvanhulle/template/commit/586ad8ca2b1f264a59573a6624d598079b15d3f7) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Add the `branch` skill and the `/branch` command
  
  `/branch` names and cuts the branch for you, from the issue the work belongs to.
  
  - Reads a GitHub issue with `gh issue view`, a ClickUp task through the ClickUp MCP server, and a Jira key from the key itself, since no Jira server is connected.
  - Picks the Conventional Commit type from the labels or the issue type, and falls back to the title.
  - Cuts `<type>/<id>-<slug>` from an up-to-date `origin/main`, so `/pr` can read the title and the `Closes` line back off it.
  
  ```bash
  /branch [#412](https://github.com/stijnvanhulle/template/issues/412)
  # fix/412-resolver-cache-miss
  ```

- [#219](https://github.com/stijnvanhulle/template/pull/219) [`1b18c7f`](https://github.com/stijnvanhulle/template/commit/1b18c7ff464758e15b4f0c88e01be96f56e4696d) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Rename the `/issue` command to `/create-issue`
  
  The command name now reads as an action rather than a noun, matching how a
  user would ask for it. The `issue` skill it invokes keeps its name, so
  `.agents/skills/issue/SKILL.md` is unaffected.

- [#219](https://github.com/stijnvanhulle/template/pull/219) [`1b18c7f`](https://github.com/stijnvanhulle/template/commit/1b18c7ff464758e15b4f0c88e01be96f56e4696d) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Rename the `/pr` command to `/create-pr`
  
  Matches the `/create-issue` rename: a verb-first name consistent with the
  rest of the command set. The `pr` skill it invokes keeps its name.

- [#219](https://github.com/stijnvanhulle/template/pull/219) [`1b18c7f`](https://github.com/stijnvanhulle/template/commit/1b18c7ff464758e15b4f0c88e01be96f56e4696d) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Rename `/branch` and `/changeset` to `/create-branch` and `/create-changeset`
  
  Completes the verb-first rename started with `/create-issue` and
  `/create-pr`: every command in the set now reads as an action. The
  `branch` and `changeset` skills they invoke keep their names.

- [#219](https://github.com/stijnvanhulle/template/pull/219) [`1b18c7f`](https://github.com/stijnvanhulle/template/commit/1b18c7ff464758e15b4f0c88e01be96f56e4696d) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Add the `backlog` skill and a new branch naming shape
  
  `backlog` works through the latest open issues one by one: run `/backlog github 10` or
  `/backlog jira` to load that many latest issues, confirm scope per issue, then implement each
  confirmed issue in its own git worktree with its own subagent.
  
  The `branch` and `pr` skills now name every branch `<category>/<ISSUE-REF>_<branch-name>`
  (`feature/DEV-2048_add-dark-mode-toggle`): category in lowercase, issue reference in uppercase,
  branch name in kebab-case, joined by an underscore. This replaces the previous
  `<type>/<id>-<slug>` shape.

## 0.4.0

### Minor Changes

- [#213](https://github.com/stijnvanhulle/template/pull/213) [`927d062`](https://github.com/stijnvanhulle/template/commit/927d062a1d4398ac3a085187560dbe8ce44dfaea) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Add an `issue` skill and a `changeset` skill, both reachable as slash commands.
  
  - Adds `/issue`, which opens a GitHub issue with its type, labels, Priority, and Effort set, and says which values it guessed.
  - Adds a `changeset` skill with the layout a changeset follows: frontmatter, a one-sentence summary, bullets per user-visible change, and a before and after example.
  - Points `/changeset` at that layout, and moves the version-bump table out of the `changelog` skill.

## 0.3.1

### Patch Changes

- [#210](https://github.com/stijnvanhulle/template/pull/210) [`3e38c16`](https://github.com/stijnvanhulle/template/commit/3e38c16ea4bac4d8fbbc99e1047bea6b3b441635) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - The `pr` skill now runs the `humanizer` skill over the PR body and holds every output it writes
  to what a reader has to act on, so descriptions stay short and specific.

## 0.3.0

### Minor Changes

- [#206](https://github.com/stijnvanhulle/template/pull/206) [`40c5cf8`](https://github.com/stijnvanhulle/template/commit/40c5cf8bb776c3ad5b3ac5934756b6582dc029af) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Add the `ponytail` skill and its `/ponytail` command, which audits a diff against a reuse-first decision ladder to catch unneeded dependencies, wrappers, and config surface before they land.

- [#205](https://github.com/stijnvanhulle/template/pull/205) [`db8c007`](https://github.com/stijnvanhulle/template/commit/db8c007dc6c54646aa64e1bf4a09bcbf091f3f5d) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Remove the spec-driven workflow tryout: the `spec-driven` skill, `plans/`, and the `/spec`,
  `/plan`, `/implement`, and `/verify` commands. The `plan` output style stays for a quick, inline
  implementation plan with no file scaffolding. This drops slash commands and a skill that shipped
  in the plugin, so treat it as breaking if you relied on them.

- [#205](https://github.com/stijnvanhulle/template/pull/205) [`db8c007`](https://github.com/stijnvanhulle/template/commit/db8c007dc6c54646aa64e1bf4a09bcbf091f3f5d) Thanks [@stijnvanhulle](https://github.com/stijnvanhulle)! - Add a `/pr` command and rewrite the `pr` skill so an agent can take a branch from written code to
  an open pull request: the pre-push checks, the changeset decision, the commit and title format,
  how to fill each section of the PR template, and what to do when CI turns red.
