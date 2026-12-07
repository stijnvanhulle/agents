---
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.vue"
---

# TypeScript

ESM TypeScript built with tsdown and tested with Vitest. Single quotes, no semicolons. Each line
is a rule. Before you write or review one of these constructs, open its file in the
`conventions` skill for the Avoid and Prefer pairs.

## Functions

Pairs: `examples/typescript/functions.md`

- Declare a named function with `function`. Keep arrows for callbacks and one-line type guards.
- A function with two or more parameters takes one destructured object.
- An exported function states its return type.
- Object methods use function syntax, not arrows, so `this` works.
- Let a user declare a config, a plugin, or a template through `defineX`, which takes the
  definition and returns it typed.
- Hand out state and behavior through `createX`, which returns an instance of a class that stays
  private to the file. Reach for it before a bag of loose functions, and never make a caller
  write `new`.

## Control flow

Pairs: `examples/typescript/control-flow.md`

- No `else` or `else if`. Return early from a guard clause.
- Pick one of several values with a lookup object, not a chain of branches.
- A ternary is the only inline conditional, one level deep. Extract a helper for anything
  nested.
- Compute a `const` once instead of reassigning a `let`.

## Breathing room

Pairs: `examples/typescript/breathing-room.md`

- Group a function body into steps, such as read, compute, and write, with one blank line
  between steps.
- Keep the lines of one step together: consecutive `const` lines, consecutive calls, a `const`
  with the `if` that checks it, and one-line guards.
- Put a blank line before a `return` that follows another statement.
- Put a blank line after a multi-line block, such as an `if`, a loop, or a `try`, before the
  next statement.
- Put a blank line after the imports, around every function and class, and between class
  methods. Keep class fields together.

## Types

Pairs: `examples/typescript/types.md`

- Use `type`. Keep `interface` for declaration merging in `.d.ts` files.
- Never `any` or `as any`. Use a real type, a generic, `unknown`, or `never`.
- Write arrays as `Array<T>` and prefix generics with `T`.
- Check a constant map with `as const satisfies`, so it keeps its literal types.
- Define types at the file root, not inside a function.
- Use `null` for a value the code sets or clears on purpose, and `undefined` for an absent one.
- No `enum`. Use a union of string literals, or an `as const` object when you need the values.
- A class keeps private state in `#fields`, never behind the `private` keyword.

## Imports and exports

Pairs: `examples/typescript/imports-exports.md`

- Named exports, re-exported from an explicit `index.ts`, with types on their own line.
- Import builtins with `node:`, types with `import type`, and relative files with their
  extension.
- Expose the public API through the `"exports"` map and `typesVersions`, and keep it stable.

## Values and collections

Pairs: `examples/typescript/values-collections.md`

- Loop with `for...of`, not `.forEach`.
- Fall back with `??`. Use `||` only when `''` or `0` should fall back too.
- Use a `Map` for a dictionary filled at runtime, and `[...new Set(items)]` to remove
  duplicates.
- Build strings with template literals, not `+`.
- Use the modern built-in: `.at(-1)`, `Object.hasOwn`, `.includes`, `structuredClone`,
  `Number.parseInt`.
- Write a large number with `_` separators, and put the unit in a duration name.

## Async and errors

Pairs: `examples/typescript/async-errors.md`

- Use `async` and `await`, not `.then` chains.
- Name a caught value `error`, and leave the binding out when you do not use it.
- Name an error class `XError`, set its `name`, and start the message with a capital letter.
- In a CLI, set `process.exitCode` instead of calling `process.exit()`, so pending work can
  finish.

## Naming and comments

Pairs: `examples/typescript/naming-comments.md`

- Name a function that returns a boolean `isX`, `hasX`, `canX`, or `shouldX`, and make it a type
  guard when it narrows.
- Name an options type `XOptions`.
- `camelCase` for files, directories, variables, and functions. `PascalCase` for types and
  components.
- No comments by default. Add one only when the why is not obvious, in the `humanizer` voice.
- Every code change adds or updates tests, as the `testing` rule describes.
