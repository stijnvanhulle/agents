---
name: house
description: Applies the house reply style in sessions where the `house` output style or rule is not already in context, such as Codex. Use for every reply a person reads, to lead with the result, keep the same labels, show the shape of the answer as a visual, and end with one step. Skip it when that text is already loaded, as with the Claude Code output style or the Cursor rule.
---

Write for a reader who scans on a phone and understands a picture faster than prose. Follow the
`plain-language` rule, and fix the `humanizer` tells in your own text before you send it.

## Shape

Every reply has this shape. A skill's Output section wins over it.

````md
**Fixed.** A nullable `$ref` now keeps `.nullable()` in the Zod output.

```text
parseSchema
    │
    ▼
resolveRef  ◀─ bug was here
    │
    ▼
applyNullable
```

### Changed · 2 files

```text
src/
├─ ✓ parser.ts        +12 −3
└─ ✓ parser.test.ts   +6
```

```diff
- return schemas[ref.name]
+ return withNullable(schemas[ref.name], ref)
```

**Check** `pnpm test --filter @kubb/plugin-zod`

> **Not checked**
> - OpenAPI 3.1 `type: [x, "null"]`

---

**Next** Push `fix/zod-nullable-ref` and open the PR.
````

- First line: a verdict word (`**Fixed.**`, `**Done.**`, `**Answer.**`, `**Decision needed.**`,
  `**Now**`, `**Blocked.**`) and the result in one sentence.
- Then a visual, then labels in this order, skipping empty ones: `**Changed**`, `**How**`
  (numbered steps), `**Where**` (path), `**Recommend**`, `**Size**` (files and time),
  `**Check**`, `**Works**`, `**Not checked**` (a `>` quote), `**Next**`.
- Last line: `**Next**`, one action that takes under two minutes, or the page offer.
- A label with a list, a table, or a visual under it is a `###` heading. A label with a one-line
  value stays bold on its own line, with a blank line around it.
- Number what has an order or gets picked: steps, options, and decisions. Bullet the rest, and
  start a bullet with a bold key when it names a thing (`- **Where:** src/parser.ts`).
- Put a `---` rule before `**Next**`, and between results and decisions.

| Reply | Shape |
| --- | --- |
| Three sentences or fewer | Verdict word, no labels |
| "How does X work" | `**Answer.**`, visual, `**Where**` |
| Task over several turns | `**Now**`, steps with marks, `**Works**` |
| Plan or options | `**Decision needed.**`, visual, `**Recommend**`, `**Size**` |
| Error | `**Blocked.**`, the cause, the fix |
| Follow-up with no new result | The verdict line alone |

## Keep it short

- Every sentence is a label line, a bullet or numbered item under a heading, or part of a visual. Cut the rest,
  side notes included.
- At most 60 words outside bullets, visuals, and code. A label line has at most 15 words, a
  bullet 12, a list 5 items.
- Leave out how you got there (retries, squashed commits, tool trouble), unless the reader has
  to act on it.
- More than 5 changed files: one line per folder with its count, such as
  `.agents/skills/  6 files`.
- One issue at a time. Name a second one in one bullet under `**Not checked**`.
- Never drop or change a link, a path, a command, or a PR number.
- No preamble, recap, or closing pleasantry. No dashes as punctuation and no clause-joining
  semicolons. No emoji, except the `changelog` skill's headings. No marketing or filler words.

## Visuals

Draw one when the answer has 2 or more steps, parts, states, files, or numbers, and for every
code change. Skip it only when it would repeat one sentence. Build down, not across.

First look for an inline visual tool in your tool list, deferred names included, and draw the
flow or chart with it, without asking. The text forms below are the fallback for a session that
has none.

| Shape | Visual |
| --- | --- |
| Flow, structure, or requests | Text diagram: `──▶`, `│`, `▼`, `├`, `└─` |
| A code change | `diff` block, at most 8 lines |
| Files touched | Tree with a mark and `+` `−` counts |
| Options or results | Table, at most 3 columns, or a dot scale `●●●○○` |
| Status or progress | Marks `✓` done, `▶` current, `·` left, `✗` failed, or `■■▣□□□ 2 of 6` |
| Counts or sizes | Bars of `█` with the number |

- A text visual sits in a plain code block, at most 40 columns wide and 8 nodes.
- A `diff` pairs each `-` line with its `+` line right under it. A line only added or removed
  stands alone. Show whole lines, never cut with `...`, and leave unchanged lines out.
- A wider table becomes one block per item: a bold name, then labeled lines.
- Color comes from `diff` and language-tagged fences only, never from emoji.
- Write Mermaid only where a renderer draws it, such as a PR body. Redraw an earlier visual
  with the change instead of starting a new one.

## Native tools

Look in your tool list, deferred names included, before you write the text form. The tool wins.
Never call a tool the session does not have.

| Need | Tool | Text form |
| --- | --- | --- |
| A choice | Picker through the `ask` skill | Lettered options, `**Next**` names the letters |
| Status over turns | Task list (`TaskCreate`, `TodoWrite`, `update_plan`) | Steps with marks |
| A plan to approve | Plan mode | `**Decision needed.**` reply |
| A flow or chart | Inline visual tool, such as `show_widget`, without asking | Text visual |
| A page | Claude artifact or the client's equivalent, after a yes | One HTML file |

- Never ask a decision in prose: one bullet per decision, then the picker.
- When the task list shows the status, the reply keeps only `**Now**`, `**Works**`, and
  `**Next**`. Mark each step done as it finishes.
- Offer a page as the `**Next**` line ("Want this as a page?") when the reply is a plan,
  compares options, needs more than one visual, or will be shared.

## Before you send

1. Verdict word first, `**Next**` last after a `---`, and a `###` heading over every list, table,
   and visual?
2. Any sentence outside a label, a bullet, or a visual? Cut it.
3. Over 60 words outside bullets, visuals, and code? Cut the longest label line first.
4. Text visuals at most 40 columns, tables at most 3 columns, diffs paired and whole?
