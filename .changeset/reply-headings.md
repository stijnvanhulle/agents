---
"@stijnvanhulle/claude-plugin": patch
"@stijnvanhulle/cursor-plugin": patch
"@stijnvanhulle/codex-plugin": patch
---

Give replies and `ask` decision blocks more structure: headings, numbered options, and a rule between parts.

```diff
- **Hook context JSDoc** · should fix
+ ### 1. Hook context JSDoc
+
+ - **Severity:** should fix
```

- In `house`, a label with a list, a table, or a visual under it becomes a `###` heading.
- An `ask` block lists its options as a numbered list in picker order.
