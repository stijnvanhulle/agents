---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

Split the `code-style` rule into `typescript`, `vue`, and `react` rules, with an Avoid and Prefer pair per rule in `examples/`.

```diff
- .agents/skills/conventions/rules/code-style.md
+ .agents/skills/conventions/rules/typescript.md
+ .agents/skills/conventions/rules/vue.md
+ .agents/skills/conventions/rules/react.md
+ .agents/skills/conventions/examples/
```

- A rule file is a short index, and the pairs load per construct, so a session reads only what it touches.
- `deslop` checks the matching rules during its audit, and `ask` blocks drop the mark and number.
- The rules gain conventions already used across the Kubb repos: 14 for TypeScript, 15 for Vue and Nuxt, 5 for JSX, and 10 for tests, and `testing` becomes an index with pairs too.
