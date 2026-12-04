---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

Make the `house` reply style easier to scan: a bold verdict word, fixed labels, text visuals, and the client's own tools.

- Opens each reply with a verdict such as `**Fixed.**`, then `**Changed**`, `**Check**`, `**Not checked**`, and `**Next**`.
- Draws text visuals from 2 parts up, at most 40 columns wide: flows, file trees, and a `diff` per code change.
- Caps prose at 60 words, and uses the picker, the task list, and plan mode before writing them as text.
