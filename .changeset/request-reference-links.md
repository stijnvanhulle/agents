---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

Replies write a pull request, merge request, or issue number as a link to its page.

- The `github` and `gitlab` skills take the address from `gh` and `glab` output, so a self-hosted host works too.

```diff
- #65
+ [#65](https://github.com/owner/repo/pull/65)
- !65
+ [!65](https://gitlab.com/group/project/-/merge_requests/65)
```
