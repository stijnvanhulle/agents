---
name: ask
description: Asks the user to decide through the native picker, or a lettered list when there is none. Use for any question with discrete answers, such as merging a PR, a bump, or which findings to fix, even when no skill says to ask.
---

# Ask

Put a decision to the user and wait for the answer before the step it decides.

Input: the decisions to put to the user, each with its options.

## 1. Pick the tool

Use the first one the session has. Never call a tool that is not available.

| Tool | Client | Read first |
| --- | --- | --- |
| `AskUserQuestion` | Claude Code, Claude Desktop | |
| `AskQuestion` | Cursor | |
| `request_user_input_async` | Paseo, or Codex when the mode exposes it | [references/paseo.md](references/paseo.md) |
| `request_user_input` | Codex Plan mode | [references/codex.md](references/codex.md) |
| None | Lettered options in chat, same order plus `Other`. Ask for the letter | |

Read only the file for the tool you use.

## 2. Show the details

In the same reply, before the picker call, write one block per decision, stacked and never in a
table.

````md
---

### 1. Hook context JSDoc

- **Severity:** should fix
- **Where:** `src/types.ts:172`
- **Problem:** The JSDoc says the hook gets the `default` output, but it gets the node options
  before variant rules.
- **Why:** Plugin authors read the JSDoc and code against the wrong shape.

```diff
- * The options of the `default` output.
+ * The node options, before variant rules apply.
```

**Options**

1. **Reword the JSDoc** (recommended): 2 lines, no behavior change
2. Rename the field to match: 3 files, breaking
3. Comment only
4. Skip
````

1. A `---` rule and a `###` heading with the decision's number and short name, no mark in front.
2. Bullets with a bold key, one sentence each:
   - `Severity`: blocking, should fix, or nit, for a finding only.
   - `Where`: `path:line`, the PR, or the setting.
   - `Problem`: what happens now.
   - `Why`: what it costs when it stays. A rule name alone is not a reason.
3. For a code change, a `diff` of your pick, at most 6 whole lines, each `-` line paired with its
   `+` line and a line only added or removed on its own. Otherwise show the 6 that matter.
4. `**Options**`, then a numbered list in picker order, your pick first and in bold, each with
   its cost.

## 3. Shape the questions

```md
Avoid:  K2: types.ts:172,176 says the hook ctx describes the `default` output, but it holds
        the node options before variant rules. Correct the JSDoc?
Prefer: header `types.ts`
        The JSDoc for the hook context describes the wrong options. How should it be fixed?
```

- The question stands alone, in everyday words, at most 20 words: the problem, then the ask.
  No finding ids, line numbers, or pointers into the chat (`Fix 3?`). One problem per question.
- The file name goes in the picker's short header (`header` in `AskUserQuestion`, 12 characters),
  not in the question. Use a topic such as `Bump` when it does not fit or there is no file.
- Offer 2 to 4 real options, your pick first and marked `(Recommended)` with the reason. An
  option names the change (`Reword the JSDoc`, not `Fix`). Offer both when two fixes are
  reasonable.
- Each description says what happens after the pick and its cost: lines or files, and whether
  behavior changes.
- Where the picker has a preview per option (`preview` in `AskUserQuestion`), fill it for every
  option that changes code or output, with that option's `diff` or output in a fenced block, since
  a bare `-` or `+` line renders as a bullet.
- One single-select question per independent decision. Put the questions of one concept, such as
  one pass, skill, or kind of fix, in one call of up to 10 steps. Send the next concept in the
  next call, after the first answers. When the picker takes fewer, split the group. Never a bundle
  such as `All`, `None`, or `Apply both`. Allow multiple selection only when several answers can
  be true.
- For an open question, offer likely answers and allow custom input, unless the calling skill
  forbids guessed options.
- Never put a secret in an option. Ask for it in prose and never echo it.

## 4. Wait

Ask before the step, not after: do not write the file, commit, or push that the answer decides
until it arrives. When the question is skipped or unanswered, do not choose for the user, and do
not guess now and report the guess later. Stop at that decision, say what is missing, and finish
only the work that does not depend on it. A merge, an issue comment or edit, and a version bump
always wait. Opening a PR or MR, or commenting on one, does not.

## Output

The detail blocks, then the picker. After the answer, one bullet per decision naming the choice,
then the work it unlocked.
