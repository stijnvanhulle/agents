---
"@stijnvanhulle/claude-plugin": minor
"@stijnvanhulle/cursor-plugin": minor
"@stijnvanhulle/codex-plugin": minor
---

The `typescript` rule gains a Breathing room group that says where blank lines go, and the `testing`, `vue`, and `react` rules group their code the same way.

- Group a function body into steps, with one blank line between steps.
- Keep consecutive `const` lines, consecutive calls, a `const` with the `if` that checks it, and one-line guards together.
- Put a blank line after a multi-line block, after the imports, around every function and class, and between class methods.
- Put a blank line between test cases and before the first `expect` of a case.
- Group a Vue script by state, `computed`, and functions, and order a React component by hooks and derived values, effects, and handlers.

```diff
  const config = await readConfig(path)
  const files = await generate(config)
+
  await clean(config.output)
  await write(files)
+
  return files
```
