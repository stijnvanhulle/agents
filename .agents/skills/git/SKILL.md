---
name: git
description: Picks the diff a review or audit covers, the uncommitted changes or the branch against the default branch, and names the default branch. Use when a skill needs to know which changes to check, or whether the base is main or master.
user-invocable: false
allowed-tools: Bash(git diff *) Bash(git status *) Bash(git log *) Bash(git rev-parse *) Bash(git symbolic-ref *)
---

# Git

The changes an audit covers, and the branch they are measured against. Other skills point here.

Input: a file or path, `in <folder>`, or nothing.

## 1. Default branch

`main` in the commands of these skills stands for the default branch. When
`git symbolic-ref --short refs/remotes/origin/HEAD` prints another branch, such as `origin/master`,
use its name without the `origin/` prefix (`master`) wherever a skill says `main`.

## 2. Scope

Audit the smallest diff that answers the request. Take the first row that matches:

| Input | Scope | Diff |
| --- | --- | --- |
| A file or path | What it names | The changes in it, or the whole file when the user asks |
| Nothing, with uncommitted changes | Those changes | `git diff HEAD`, plus the untracked files in `git status --short` |
| Nothing, on a clean tree | The branch since it left `main` | `git diff origin/main...HEAD` |

An input of `in <folder>` means run the git commands there. Take the whole branch only when the
user asks for it. Judge the lines the diff changes, and read other code only to check a changed
line against what it calls or what calls it.

## Output

One line naming the scope and its diff, such as "uncommitted changes" or
"`feature/x` against `main`".
