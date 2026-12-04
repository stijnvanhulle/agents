---
name: ask
description: Puts a decision to the user through the client's native picker, or a lettered list when none exists. Use for any question with discrete answers, such as a push, a version bump, or which findings to fix, even when no other skill says to ask.
---

# Ask

Put a decision to the user and wait for the answer before the step it decides.

## 1. Pick the tool

Use the first one the session has. Never call a tool that is not available.

| Tool | Client | Read first |
| --- | --- | --- |
| `AskUserQuestion` | Claude Code, Claude Desktop | |
| `AskQuestion` | Cursor | |
| `request_user_input_async` | Paseo, or Codex when the mode exposes it | [references/paseo.md](references/paseo.md) |
| `request_user_input` | Codex Plan mode | [references/codex.md](references/codex.md) |
| None | Lettered options in chat, same order plus `Other`. Ask for the letter | |

Read only the file for the tool you use: those pickers have their own limits.

## 2. Show the details

In the same reply as the picker call, and before it, write one block per decision. The picker
has no room for detail and covers the chat on mobile, so the blocks are the only place the user
can judge each decision. A prose paragraph or a line such as "findings will follow" is not a
summary.

Stack each block top to bottom, so it reads on a phone without sideways scrolling. Never put the
decisions in a table: a wide table does not fit a narrow screen.

1. A bold line with a severity mark (`▲` blocking, `●` should fix, `○` nit), the number, and the
   short name the picker question also uses.
2. Where: `path:line`, the PR, or the setting, on its own line.
3. The problem, in one sentence: what the code does now.
4. `**Why**` and the reason to change it, in one sentence: what it costs the reader or the user
   when it stays. A rule name alone is not a reason.
5. For a code change, a `diff` block of your recommended option, at most 6 lines. Pair each
   `-` line with its `+` line, let a line that is only added or removed stand alone, show whole
   lines, and leave unchanged lines out.
6. One bullet per option the picker offers, your pick first and in bold, each with its cost.

````md
**● 1. Hook context JSDoc**
`src/types.ts:172`
The JSDoc says the hook gets the `default` output, but it gets the node options before variant
rules.
**Why** Plugin authors read the JSDoc and code against the wrong shape.

```diff
- * The options of the `default` output.
+ * The node options, before variant rules apply.
```

- **Reword the JSDoc** (recommended): 2 lines, no behavior change
- Rename the field to match: 3 files, breaking
- Comment only
- Skip

**○ 2. Repeated cast**
`src/render.tsx:31`
`as ApiMeta` repeats the type TypeScript already infers.
**Why** A cast hides the error when the real type changes later.

```diff
- const meta = api.meta as ApiMeta
+ const meta = api.meta
```

- **Remove the cast** (recommended): 1 line
- Comment only
- Skip
````

## 3. Shape the questions

- Each question stands alone. Mobile clients hide the chat behind the picker, so the question
  must make sense without the blocks.
- Write the question in everyday words, at most 20 words: the problem first, then what you ask.
  No finding ids (`K2`), no line numbers, and never a pointer only the chat defines (`Fix 3?`).
  Put the file name in the picker's short header when it has one, such as `header` in
  `AskUserQuestion`, and then leave it out of the question. Count the words before you send, and
  split a question that joins two problems with "and".

  ```md
  Avoid:  K2: types.ts:172,176 says the hook ctx describes the `default` output, but it holds
          the node options before variant rules. Correct the JSDoc?
  Prefer: header `types.ts`
          The JSDoc for the hook context describes the wrong options. How should it be fixed?
  ```

- Offer 2 to 4 real options, likely answer first. An option names the concrete change, not a
  verb: `Reword the JSDoc`, not `Fix`. When the problem has two reasonable fixes, offer both.
- Each description says what happens after the pick and what it costs: lines or files touched,
  and whether behavior changes.
- Mark the option you think is best `(Recommended)` and give the reason in its description.
- When the picker shows a preview per option, as `AskUserQuestion` does with `preview`, fill it
  for every option that changes code or output: the `diff` of that option, or the output as it
  will look. The user then compares the options inside the picker, without the chat.
- One question per independent decision, sent together. `AskUserQuestion` takes four per call,
  so send the rest in a follow-up call rather than dropping any. Merge questions only when their
  answers settle one decision.
- Per-item decisions, such as review findings, get one single-select question each, offering the
  concrete fixes and `Skip`. Never a bundle such as `All (1-7)`, `None`, or `Apply both`.
- Allow multiple selection only when several answers can be true, never for per-item decisions.
- For an open question, offer likely answers and allow custom input, unless the calling skill
  forbids guessed options.
- Never put a secret or credential in an option. Ask for it in prose and never echo it.

## 4. Wait

Ask before the step, not after: do not write the file, commit, or push that the answer decides
until it arrives. When the question is skipped or unanswered, do not choose for the user, and do
not guess now and report the guess later. Stop at that decision, say what is missing, and finish
only the work that does not depend on it. A push or a version bump always waits.

## Output

The detail blocks, then the picker. After the answer, one bullet per decision naming the choice,
then the work it unlocked.
