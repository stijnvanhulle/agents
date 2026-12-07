# Gate: Review mode

## 1. Scope the change

Review the smallest diff that answers the request. Take the first row that matches:

| Input | Scope | Diff |
| --- | --- | --- |
| `#12`, `!12`, `owner/repo#12`, or a request URL | That request | The host skill's diff row |
| Nothing, with uncommitted changes | Those changes | `git diff HEAD`, plus the untracked files in `git status --short` |
| Nothing, on a clean tree | The branch since it left `main` | `git diff origin/main...HEAD` |

Judge the lines the diff changes. Read unchanged code only to check a changed line against what it
calls or what calls it. A problem on a line the diff does not touch stays out of the findings.

When the user asks for a full review in words, also read each changed file whole with its callers,
or every file under the path they name. Never widen the scope on your own. For a whole codebase,
use `tech-debt`.

Pick the host skill, `github` or `gitlab`, from the input or the remote, and use its commands for
every read and write in this mode. On another host, skip the request reads and review the diff.
When the scope is a request, or the branch has one, read its title, body, linked issue, commits,
open review threads, and CI status, and check the claims in the description and commits against
the diff.

For a request on a clean working tree, check out its branch so the review can run the checks.
For a request on a dirty tree, fetch its branch and read files with
`git show origin/<branch>:<path>`. Write the diff to a file outside the working tree for the
subagent.

## 2. Run the passes

In Claude Code and Cursor, run the `gate` subagent with the diff file, tell it whether the
branch is checked out and whether the user asked for a full review, and take its findings for
passes 1 to 5. Elsewhere, run the passes yourself, substance before style before prose, reading
each skill for its criteria:

1. `conventions` and correctness: logic errors, edge cases, security at trust boundaries, and a
   test for every code change.
2. `deslop`: the reuse-first ladder and the code tells.
3. `jsdoc`: every touched export.
4. `humanizer`: changed comments and markdown, plus the title and body.
5. `documentation`: a changed docs page or blog post.
6. Open PR steps 1 to 7 in `SKILL.md` as checks, so the branch name, changeset, commit split,
   body, and CI get a pass or fail. Skip this pass when the scope is uncommitted changes.

Skip a pass with nothing in its category rather than forcing a finding. Until step 4, nothing is
edited, posted, or pushed.

## 3. Report, then ask

Write the findings list (see Output), then in the same reply follow the `ask` skill:

- One question per finding. Offer the best fix first, a second fix when there is another
  reasonable one, then `Comment only` and `Skip`. A fix edits the checked-out branch, and
  `Comment only` posts the finding on the request. Send a follow-up call when the picker takes
  fewer questions than there are findings.
- After those answers, one question for the verdict, since it depends on what stays:
  `Comment`, `Request changes`, `Approve`, or `Close`. Recommend `Request changes` with a
  blocking finding, `Approve` with none, and `Comment` otherwise. GitHub refuses `Approve` and
  `Request changes` on your own request, so offer `Comment`, `No review`, or `Close` there.

A skipped question stops that part: never post, approve, or close on a guess.

## 4. Act on the answers

| Choice | Action, with the host skill's commands |
| --- | --- |
| Comment, Request changes, Approve | One review with the body and each confirmed finding as an inline comment. On GitLab the note carries a request for changes |
| Close | Post the reason, then close |
| A fix | Follow `deslop` step 4 on the checked-out branch: surgical edits, format, lint, tests, re-audit. A merge conflict gets its own merge commit before the fixes. The fixes stay in the working tree, and a commit or push is a separate `ask` as Open PR step 6 says |

A posted finding carries its `path:line`, the problem, and the fix, in one or two sentences.
Run `humanizer` over anything you post, since you wrote it in this task.

## Output

One line naming the scope and its diff, such as "uncommitted changes" or
"`feature/x` against `main`". Then the `ask` detail blocks, one per finding, grouped by severity
(blocking, should-fix, nit) within pass order. Start the problem line with the pass. Then one
row per Open PR step that fails, with the reason, and one line naming the steps that pass. A miss
that cannot change after the push is a fail marked "left as is". End with one
bullet naming what you checked and found fine, including CI and mergeability, and the verdict:
ready, or what blocks it. After acting: the review or comment URL, or "not posted", and one
bullet per fix left in the working tree.
