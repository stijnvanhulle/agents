---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

Split the `code-style` rule into `typescript`, `vue`, and `react` rules, each rule one line with an Avoid and Prefer pair.

```diff
- .agents/skills/conventions/rules/code-style.md
+ .agents/skills/conventions/rules/typescript.md
+ .agents/skills/conventions/rules/vue.md
+ .agents/skills/conventions/rules/react.md
```

- The `conventions` skill loads a rule file by what you touch, such as a `.vue` component or an `if`.
- `deslop` now checks the matching rules during its audit, not only when it applies a fix.
