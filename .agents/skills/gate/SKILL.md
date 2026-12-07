---
name: gate
description: Reviews a change, or gets your own branch ready and opens its GitHub pull request or GitLab merge request. Review mode takes the smallest diff that fits (a request, the uncommitted changes, or the branch against main, and whole files only when asked for a full review), runs the conventions, deslop, jsdoc, humanizer, and documentation passes, then asks what to do with each finding and with the request (comment, request changes, approve, fix, or close). Open PR mode takes your own branch to merge-ready, including branch name, checks, changeset, commits, title, body, push, and CI. Use when asked to review a PR or MR or whether one is ready to merge, and load it before the first commit whenever work will end in a commit, push, or PR, including a session told to push to a branch.
---

# Gate

Two modes for a pull request or merge request. Review judges a request someone opened, or one you
want checked before merging, and acts only on what the user picks. Open PR takes your own branch
to merge-ready and opens the request, in order. Load this skill before the first commit, since
the branch name and the commit split are hard to change after a push.

## Review

### 1. Scope the change

Review the smallest diff that answers the request. Take the first row that matches:

| Input | Scope | Diff |
| --- | --- | --- |
| `#12`, `!12`, `owner/repo#12`, or a request URL | That request | The host skill's diff row |
| Nothing, with uncommitted changes | Those changes | `git diff HEAD`, plus the untracked files in `git status --short` |
| Nothing, on a clean tree | The branch since it left `main` | `git diff origin/main...HEAD` |

`main` stands for the default branch, as the `branch` skill's step 4 defines it.

Judge the lines the diff changes. Read unchanged code only to check a changed line against what it
calls or what calls it. A problem on a line the diff does not touch stays out of the findings.

When the user asks for a full review in words, also read each changed file whole with its callers,
or every file under the path they name. Never widen the scope on your own. For a whole codebase,
use `tech-debt`.

Pick the host skill, `github` or `gitlab`, from the input or the remote, and use its commands for
every read and write in this mode. When the scope is a request, or the branch has one, read its
title, body, linked issue, commits, open review threads, and CI status, and check the claims in
the description and commits against the diff.

For a request on a clean working tree, check out its branch so the review can run the checks.
For a request on a dirty tree, fetch its branch and read files with
`git show origin/<branch>:<path>`. Write the diff to a file outside the working tree for the
subagent.

### 2. Run the passes

In Claude Code and Cursor, run the `gate` subagent with the diff file, tell it whether the
branch is checked out and whether the user asked for a full review, and take its findings for
passes 1 to 5. Elsewhere, run the passes
yourself, substance before style before prose, reading each skill for its criteria:

1. `conventions` and correctness: logic errors, edge cases, security at trust boundaries, and a
   test for every code change.
2. `deslop`: the reuse-first ladder and the code tells.
3. `jsdoc`: every touched export.
4. `humanizer`: changed comments and markdown, plus the title and body.
5. `documentation`: a changed docs page or blog post.
6. Open PR steps 1 to 7 as checks, so the branch name, changeset, commit split, body, and CI
   get a pass or fail. Skip this pass when the scope is uncommitted changes.

Skip a pass with nothing in its category rather than forcing a finding. Until step 4, nothing is
edited, posted, or pushed.

### 3. Report, then ask

Write the findings list (see Output), then in the same reply follow the `ask` skill:

- One question per finding, shaped as the `ask` skill says: a plain question, and options that
  name the change. Offer the best fix first, a second fix when there is another reasonable one,
  then `Comment only` and `Skip`. A fix edits the checked-out branch, and `Comment only` posts
  the finding on the request. Send a follow-up call when the picker takes fewer questions than
  there are findings.
- After those answers, one question for the verdict, since it depends on what stays:
  `Comment`, `Request changes`, `Approve`, or `Close`. Recommend `Request changes` with a
  blocking finding, `Approve` with none, and `Comment` otherwise. GitHub refuses `Approve` and
  `Request changes` on your own request, so offer `Comment`, `No review`, or `Close` there.

A skipped question stops that part: never post, approve, or close on a guess.

### 4. Act on the answers

| Choice | Action, with the host skill's commands |
| --- | --- |
| Comment, Request changes, Approve | One review with the body and each confirmed finding as an inline comment. On GitLab the note carries a request for changes |
| Close | Post the reason, then close |
| A fix | Follow `deslop` step 4 on the checked-out branch: surgical edits, format, lint, tests, re-audit. A merge conflict gets its own merge commit before the fixes. The fixes stay in the working tree, and a commit or push is a separate `ask` as Open PR step 6 says |

A posted finding carries its `path:line`, the problem, and the fix, in one or two sentences.
Run `humanizer` over anything you post, since you wrote it in this task.

## Open PR

### 1. Branch

Never commit to `main`. If `git branch --show-current` is `main`, branch from an up-to-date
`main` with the `branch` skill's `<category>/<ISSUE-REF>_<slug>` shape, leaving out the reference
when there is none. `main` stands for the default branch, as the `branch` skill's step 4 defines
it.

When the session or harness assigns the branch, such as a cloud session told to push to
`claude/<name>`, keep that name: the assignment wins, and a rename breaks its push. Otherwise a
branch that does not match the shape, such as a desktop worktree's `claude/…` branch, gets
renamed with `git branch -m` before its first push. Keep the name of a branch already pushed.

### 2. Checks

From the repo root, run every format, lint, typecheck, and test script `package.json` defines,
and the build after package-source changes:

```bash
pnpm format && pnpm lint:fix && pnpm typecheck && pnpm test
```

A single package's tests or a lint over changed files do not replace the full run. Skip a script
the repo does not define. Fix failures at the source.

### 3. Changeset

Run the `changeset` skill for a change to a versioned package. Docs, CI, and tests alone need
none.

### 4. Commits

One imperative Conventional Commit per logical change, under 72 characters, no period. Review
`git diff --cached` first. Never commit secrets or generated output, and generate lockfiles with
pnpm.

If the work is already committed and a commit mixes changes, split it before the first push:
`git reset` to the merge base with `origin/main`, then stage and commit each change on its own.
After a push, add new commits instead.

### 5. Title and body

The title is an imperative Conventional Commit under 72 characters with no period. Take the type
from the change or the issue label, not `feature` or `hotfix`. Put `Closes #123` in the body, and open the
issue with the `issue` skill when none exists.

Fill `.github/pull_request_template.md` when it exists, without deleting sections. Otherwise use:

- Changes: what changed and why, in 1 to 3 sentences.
- How to test: three steps from a clean checkout, ending in the expected result. When the diff
  cannot supply them, use the `ask` skill. Add screenshots for visible changes.
- Checklist: tick only what ran, and explain each unticked item.
- Release impact: the changeset, docs-only, and breaking boxes match the diff.
- Impact: who is affected, and any migration.

Match the format of recently merged PRs in the repo. Keep each section short: when the body runs long, cut
background, not sections. Run `humanizer` over the prose.

### 6. Gate, then push

Before asking to push, confirm that:

- the branch name has the shape, or the branch was assigned or already pushed
- the full check scripts ran and passed
- the `changeset` skill ran, or the diff needs no changeset
- each commit holds one logical change
- `deslop` ran on the code and `humanizer` on the PR body
- the diff stays in scope: no drive-by refactors and no force-push

Run any step that did not run. When you cannot, stop and name the skipped steps instead of
pushing.

Pushing publishes the commits, so follow the `ask` skill first: name the branch and offer push and
open the PR, push only, or stop. A yes covers that branch only, and `main` is never pushed. On stop, leave the commits local
and say so.

```bash
git push -u origin <branch>
```

When the push is rejected because the remote branch moved, run
`git pull --rebase origin <branch>`, rerun the checks, and push again.

Then open the request with the host skill, `github` or `gitlab`, ready for review and with
existing labels only. One PR does one thing.

### 7. CI and review

Fix red CI before handoff, and re-run only infrastructure failures. A `blocked` merge state with
green CI means a required review is missing. Say so, since a review is not yours to supply. Reply
to each review comment with what changed and how to verify it, and propose before making a large
requested change.

## Output

For a review: one line naming the scope and its diff, such as "uncommitted changes" or
"`feature/x` against `main`". Then the `ask` detail blocks, one per finding, grouped by severity
(blocking, should-fix, nit) within pass order. Start the problem line with the severity and the
pass, and put your recommended option first and in bold.
Then one row per Open PR step with pass or fail and the reason. A miss that cannot change after the
push is a fail marked "left as is". End with one bullet naming what you checked and found fine,
including CI and mergeability, and the verdict: ready, or what blocks it. After acting: the
review or comment URL, or "not posted", and one bullet per fix left in the working tree.

After opening the request: its URL, then one bullet per gate item that was skipped, or
"nothing skipped".
