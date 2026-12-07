---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

The `issue` skill and `/create-issue` show the whole draft and ask before anything reaches the tracker.

- Runs `humanizer` over the title and body before you see the draft.
- Checks the title on its own, so it says what is wrong or what changes.
- Adds Jira notes on `contentFormat`, collapsed sections, and comments that cannot be deleted.

```diff
- Implement WebOTP
+ Login page does not let the browser fill in the emailed code
```
