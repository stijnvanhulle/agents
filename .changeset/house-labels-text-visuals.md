---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

Make the `house` reply style easier to scan: a bold verdict word, fixed labels, text visuals, and the client's own tools.

- Opens each reply with a verdict such as `**Fixed.**`, then `**Changed**`, `**Check**`, `**Not checked**`, and `**Next**`.
- Draws flows with box-drawing characters, at most 40 columns wide, so they read in a terminal and on a phone.
- Draws a visual from 2 parts up, with a `diff` for every code change and a file tree for `**Changed**`.
- Adds color through `diff` fences, and the marks `▲ ● ○` for severity.
- Uses the picker, the task list, and plan mode before writing a question, a status, or a plan as text.
