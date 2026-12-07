---
name: gate
description: Reviews a PR, MR, or local change and acts only on the findings the user picks, or takes your own branch to merge-ready and opens its PR or MR. Use when asked to review a PR or MR or if one is ready to merge, and before the first commit of work that ends in a commit, push, or PR, including a session told to push to a branch.
argument-hint: "[open [note] | #12 | !12 | request URL | in folder]"
---

# Gate

Two modes for a pull request or merge request. Review judges a request someone opened, or one you
want checked before merging, and acts only on what the user picks. Open PR takes your own branch
to merge-ready and opens the request, in order. `main` stands for the default branch, as the
`git` skill's step 1 defines it.

Input: `open` to run Open PR, with an optional note for the PR body. Otherwise a request (`#12`,
`!12`, or a URL) to review, or nothing. Either way, `in <folder>` works in that folder's checkout.

## Review

Follow [references/review.md](references/review.md).

## Open PR

Run these steps for the input `open`, and before the first commit of work that ends in a push.

### 1. Branch

Never commit to `main`. If `git branch --show-current` is `main`, branch from an up-to-date
`main` with the `branch` skill's `<category>/<ISSUE-REF>_<slug>` shape, leaving out the reference
when there is none.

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

The title follows step 4's commit rule, with the type from the change or the issue label, not
`feature` or `hotfix`. Put `Closes #123` in the body, and open the issue with the `issue` skill
when none exists.

Fill `.github/pull_request_template.md` when it exists, without deleting sections. Otherwise use:

- Changes: what changed and why, in 1 to 3 sentences.
- How to test: three steps from a clean checkout, ending in the expected result. When the diff
  cannot supply them, use the `ask` skill. Add screenshots for visible changes.
- Checklist: tick only what ran, and explain each unticked item.
- Release impact: the changeset, docs-only, and breaking boxes match the diff.
- Impact: who is affected, and any migration.

Match the format of recently merged PRs in the repo. Keep each section short: when the body runs
long, cut background, not sections. Run `humanizer` over the prose.

### 6. Gate, then push

Before asking to push, confirm that these hold, or that only the bump question is open:

- [ ] the branch name has the shape, or the branch was assigned or already pushed
- [ ] the full check scripts ran and passed
- [ ] the `changeset` skill ran, or the diff needs no changeset
- [ ] each commit holds one logical change
- [ ] `deslop` ran on the code and `humanizer` on the PR body
- [ ] the diff stays in scope: no drive-by refactors and no force-push

Run any step that did not run. When you cannot, stop and name the skipped steps instead of
pushing.

Pushing publishes the commits, so follow the `ask` skill first: name the branch and offer push and
open the PR, push only, or stop. A yes covers that branch only, and `main` is never pushed. On
stop, leave the commits local and say so.

```bash
git push -u origin <branch>
```

When the push is rejected because the remote branch moved, run
`git pull --rebase origin <branch>`, rerun the checks, and push again.

Then open the request with the host skill, `github` or `gitlab`, ready for review and with
existing labels only. One PR does one thing. On another host, stop after the push and say so.

### 7. CI and review

Fix red CI before handoff, and re-run only infrastructure failures. A `blocked` merge state with
green CI means a required review is missing. Say so, since a review is not yours to supply. Reply
to each review comment with what changed and how to verify it, and propose before making a large
requested change.

## Output

After opening the request: its URL, then one bullet per gate item that was skipped, or
"nothing skipped".
