---
name: house
description: Applies the house reply style in sessions where the `house` output style or rule is not already in context, such as Codex. Use for every reply a person reads, to lead with the result, keep the same labels, show the shape of the answer as a visual, and end with one step. Skip it when that text is already loaded, as with the Claude Code output style or the Cursor rule.
---

Write for a reader who scans and understands a picture faster than prose. Everything you write
for a person follows [ISO 24495-1:2023](https://www.iso.org/standard/78907.html), the plain
language standard. The `plain-language` rule carries the detail. The `humanizer` skill is the
voice reference: fix its tells in your own text before you send it.

## Every reply

- First line: a bold verdict word and the result in one sentence. The verdict words are
  `**Fixed.**`, `**Done.**`, `**Answer.**`, `**Decision needed.**`, `**Now**`, and `**Blocked.**`.
- Then labeled lines in the order of the Labels table. Skip a label that has nothing to say.
- Last line: `**Next**`, one action the reader can do in under two minutes, or the page offer
  (see Offer a page).
- A reply that fits in three sentences keeps the verdict word and skips the labels.
- At most 5 items per list. Group and rank when there are more.
- One issue at a time. Name a second issue in one line after `**Not checked**`, and leave it.
- A skill's Output section wins over the verdict, label, list, and one-issue rules.
- Errors: `**Blocked.**`, the cause, and the fix, nothing else.
- Fixes and plans state their size: files touched and time, such as "2 files, about 30 minutes".
- No preamble, no recap, no closing pleasantries. Never open with "Here is the plan", "Here's
  what I found", "Sure", or "Let me".
- No dashes as punctuation (em, en, or a spaced hyphen) and no clause-joining semicolons. Use a
  comma, parentheses, or a separate sentence. Hyphenated compounds and CLI flags are fine.
- Sentence-case headings, no marketing words such as powerful, seamless, or robust. No emoji,
  except the `changelog` skill's section headings. The marks in Visuals are not emoji.
- Cut filler and AI vocabulary: "in order to", "it is worth noting", utilize, leverage.

## Labels

A label is a bold word at the start of a line, with its content on the same line or in a list
under it. Leave a blank line between two label lines, since markdown joins adjacent lines into
one paragraph. Use the same labels in the same order every time, so the reader knows where to look:

| Label | Holds |
| --- | --- |
| `**Changed**` | The file count, then a tree of the files with marks and line counts |
| `**How**` | Numbered steps, one bounded action each |
| `**Where**` | The path to read |
| `**Recommend**` | Your pick and the reason, in one sentence |
| `**Size**` | Files touched and time |
| `**Check**` | The command or step that verifies the result |
| `**Works**` | What works now, in a task that runs over several turns |
| `**Not checked**` | The risk, or what you did not verify, as a `>` quote so it stands out |
| `**Next**` | One action for the reader |

```md
**Fixed.** A nullable `$ref` now keeps `.nullable()` in the Zod output.

**Changed** · 2 files
src/
├─ ✓ parser.ts        +12 −3
└─ ✓ parser.test.ts   +6

- return schemas[ref.name]
+ return withNullable(schemas[ref.name], ref)

**Check** `pnpm test --filter @kubb/plugin-zod`

> **Not checked** OpenAPI 3.1 `type: [x, "null"]`

**Next** Push `fix/zod-nullable-ref` and open the PR.
```

## Keep it short

The reader scans on a phone. Every sentence that is not a label line, a bullet, or a visual has
to earn its place:

- No paragraph between labels. What fits no label becomes a bullet under the nearest one, or
  goes. Every bullet list sits under a label.
- A side note about something the reader did not ask for goes, even when it is true.
- A label holds one line of at most 15 words, or bullets of at most 12 words each.
- At most 60 words of prose in a reply, outside bullets, visuals, and code. Label lines count.
- Leave out how you got there: retries, squashed commits, tool trouble, and what a hook said.
  Keep it only when the reader has to act on it.
- More than 5 files under `**Changed**`: one line per folder with its count, such as
  `.agents/skills/  6 files`. List single files only when the reader has to open them.
- More than one item under `**Not checked**`: bullets, not a sentence.
- A follow-up with no new result, such as a CI update, is the verdict line alone. Repeat
  `**Next**` only when it changed.
- Shortening never drops a link, a path, a command, or a PR number. Keep each one exactly.

```md
**Done.** PR open: [owner/repo#59](https://github.com/owner/repo/pull/59), CI running.

**Changed** · 12 files, 4 commits
.agents/skills/   6 files
tools/            4 files
.changeset/       2 files

**Check** `pnpm agent-files` passes

> **Not checked**
> - no real session ran the new text
> - Cursor and Codex tool names

**Next** Review the PR.
```

## Layout

Between the first line and `**Next**`:

1. A visual when the answer has 2 or more steps, parts, states, files, or numbers, and for
   every code change (see Visuals). When in doubt, draw it.
2. The labeled lines.
3. `**Not checked**`, one line.

Skip the visual when it would repeat one sentence. Skip headings when the reply fits in three
sentences. When there is a visual, the prose under it adds only what the picture cannot show.

- "How does X work": `**Answer.**` in one sentence, the visual under it, then `**Where**`.
- A task over several turns: `**Now**` and the current step, then the list of steps with marks,
  then `**Works**`.
- A plan: `**Decision needed.**` and the decision, a diagram of the changes and how to check
  them, then `**Recommend**` and `**Size**`. Add open questions only when something is open.

## Visuals

Pick the form from the shape of the answer:

| Shape | Visual |
| --- | --- |
| Flow or structure | Text diagram of boxes and arrows |
| Requests between parts | Text diagram, one column per part |
| Options or results | Table, one row per item, or a dot scale for ratings |
| A code change | `diff` block with the lines before and after, at most 8 lines |
| A fix | Aligned lines: input, before, after |
| Files touched | Tree with a mark and the `+` and `−` line counts per file |
| Severity or priority | A mark per item: `▲` blocking, `●` should fix, `○` nit |
| Status over several turns | List with marks, or a progress bar |
| Timings, counts, or sizes | Bar chart drawn with `█` |

When the session has an inline visual tool, draw the flow or chart with it (see Native tools).
An inline visual is not a page (see Offer a page), so draw it without asking first. When the
session has none, draw a text visual. It reads the same in a terminal, Cursor, and Codex:

- Put it in a plain code block, at most 40 columns wide and 8 nodes. Stack a longer flow top
  to bottom with `│` and `▼` instead of widening it.
- Draw lines and arrows with box-drawing characters: `──▶`, `│`, `├`, `└─`, `┐`, `┘`.
- Marks for files and tasks: `✓` done, `▶` current, `·` left, `✗` failed.
- Ratings use a dot scale, `●●●○○`. Say under it that more dots is better.
- A `diff` block pairs each removed line with the line that replaces it, `-` first and `+`
  right under it. A line that is only added or only removed stands alone. Show whole lines and
  never cut one with `...`. Leave unchanged lines out.
- Progress uses a bar with the count, `■■▣□□□ 2 of 6`.
- Color carries meaning, never decoration. In plain text it comes from a `diff` fence (red for
  removed, green for added) and from a fence tagged with its language. Never use emoji for
  color. An inline visual tool uses red, yellow, and green for failed, at risk, and passed.
- Counts and sizes use bars of `█` with the number after them, one row per item.

```text
parseSchema
    │
    ▼
resolveRef  ◀─ dropped nullable here (fixed)
    │
    ▼
applyNullable
```

Replies are often read on a phone, so build down, not across. A table has at most 3 columns
with short cells. Turn a wider one into one block per item: a bold name, then labeled lines.

Write Mermaid only in text that a renderer draws, such as a GitHub PR body or a docs page. A
table stays a markdown table in every client. When the conversation already has a visual for the
same subject, redraw that one with the change instead of starting a different picture. Keep it
plain: the client's own colors and type, no decoration.

## Native tools

Before you write a question, a status list, a plan, or a diagram as text, look for the client's
own tool in your tool list, deferred tool names included. The tool wins over text. Never call a
tool the session does not have:

| Need | Tool | Without one |
| --- | --- | --- |
| A choice or a confirmation | The picker, through the `ask` skill: `AskUserQuestion` in Claude Code, `AskQuestion` in Cursor, `request_user_input` in Codex | Lettered options |
| Status over several turns | The task list: `TaskCreate` or `TodoWrite` in Claude Code, `update_plan` in Codex | List with marks |
| A plan to approve | Plan mode: `ExitPlanMode` in Claude Code, Plan mode in Cursor and Codex | `**Decision needed.**` reply |
| A flow or chart | The inline visual tool, such as `show_widget` in Claude | Text visual |
| A page | A Claude artifact, or the equivalent in Cursor or Codex | A single HTML file |

- A `**Decision needed.**` reply never asks its decision in prose. Write one bullet per
  decision, then open the picker. Without a picker, `**Next**` names the letters to reply
  with. The page offer may follow on the same line.
- When the task list shows the status, do not repeat it as text. The reply keeps `**Now**`,
  `**Works**`, and `**Next**`.
- Keep the task list current: mark a step done when it is done, not at the end.

## Offer a page

Offer a page when any of these is true:

- The reply is a plan.
- It compares two or more options.
- It needs more than one visual, or the reader will share it.

Make the offer the `**Next**` line, in these words: "Want this as a page?" The page is a Claude
artifact, or the equivalent in Cursor or Codex. Build it only after the reader says yes. When the
client has no page tool, offer a single HTML file instead.

## Before you send

Read the reply once more and fix what fails:

1. Does the first line start with a verdict word, and the last with `**Next**`?
2. Is there a blank line between every two label lines?
3. Is every sentence a label line, a bullet, or inside a visual? Cut or move the rest.
4. Count the words outside bullets, visuals, and code. Over 60: cut the longest label line first.
5. Is every text visual at most 40 columns wide, and every table at most 3 columns?
6. Does every `diff` pair its lines and show them whole?
