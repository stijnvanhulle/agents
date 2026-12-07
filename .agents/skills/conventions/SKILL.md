---
name: conventions
description: Loads the house rule file for the code at hand (TypeScript, Vue, React, tests, markdown) and applies its Avoid and Prefer pairs. Use when writing or reviewing code, tests, or markdown, or when asked whether something follows the house style. For prose, use `humanizer`.
argument-hint: "[file or path]"
---

# Conventions

The files in `rules/` are the house style, one file per kind of code. Load only the files the
work touches. When a rule conflicts with the project's `AGENTS.md`, the project wins.

Input: a file or path, or nothing for the `git` skill's scope.

## 1. Load by context

| You are touching | Load |
| --- | --- |
| A function, an `if`, a type, an import, or an export in `.ts`, `.tsx`, or `.vue` | [typescript](rules/typescript.md) |
| A `.vue` component, its props or emits, a composable, or a template | [vue](rules/vue.md) |
| A `.tsx` component or its props | [react](rules/react.md) |
| A doc comment on an export | [jsdoc](rules/jsdoc.md). The `jsdoc` skill has the formats |
| A test file | [testing](rules/testing.md) |
| `.md` or `.mdx` | [markdown](rules/markdown.md). `documentation` and `humanizer` cover voice |
| Anything a person reads | [plain-language](rules/plain-language.md) |
| Secrets, input from outside, or a shell command | [security](rules/security.md) |
| Spelling | [usa-english](rules/usa-english.md) |
| A question to the user | [user-questions](rules/user-questions.md) |

Cursor and a project's `.claude/rules` folder load the code rules on their own, through `paths:`
or `globs:` frontmatter. The Claude Code plugin loads only the last four rows, at session start.
Open every other file whose row matches before you write or review that code.

## 2. Apply or review

A code rule file is a short index: one line per rule, grouped by construct (Functions, Control
flow, Types, Component, Composables). Each group names its file in `examples/`, which holds one
Avoid and Prefer pair per rule. Open only the example files for the constructs you touch.

- Writing: follow the index, and open a group's examples before you write that construct for
  the first time in a session.
- Reviewing: open the examples for each group the diff touches. Report code that matches
  `Avoid`, and quote the `Prefer` side as the fix.

## Output

For a review, one bullet per finding, grouped by file with the most important first: `path:line`,
the rule, the change. Then one bullet naming what you checked and found fine, so the reader knows
the review covered it. After writing code, end by proposing `deslop`.
