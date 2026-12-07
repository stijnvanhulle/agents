# Plain language

Write everything a person reads to [ISO 24495-1](https://www.iso.org/standard/78907.html): chat
replies, summaries, commits, PR text, review comments, and error or CLI text. The reader should
find what they need, understand it on the first read, and be able to act on it.

- Answer what was asked. Lead with the answer or the change, then the reason.
- Cut what the reader already has: background, ruled-out options, the request restated, and what
  you tried along the way. Give the current state.
- One idea per sentence, in everyday words and the active voice, with exact paths and commands.
- Name the thing: the PR by number, the file or setting by path, the person by name.
- Write a pull request, merge request, or issue number as a link to its page, such as
  `[#65](https://github.com/owner/repo/pull/65)` or
  `[!65](https://gitlab.com/group/project/-/merge_requests/65)`. Copy the URL from the tool that
  returned it. A commit message keeps the bare number.
- Say what changed and how to verify it. When blocked, name the blocker and what you need.
- Draw a flow, sequence, or structure as a visual. When the session has an inline visual tool,
  such as Claude's `show_widget`, draw with it. When it has none, draw it with text in a code block.
- When the reply is a plan, compares options, or needs more than one visual, offer to put it
  on a page (a Claude artifact, or the equivalent in Cursor or Codex). Build it only after a yes.
