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

## Control flow

Pairs: `examples/typescript/control-flow.md`

- No `else` or `else if`. Return early from a guard clause.
- Pick one of several values with a lookup object, not a chain of branches.
- A ternary is the only inline conditional, one level deep. Extract a helper for anything
  nested.
- Compute a `const` once instead of reassigning a `let`.

## Types

Pairs: `examples/typescript/types.md`

- Use `type`. Keep `interface` for declaration merging in `.d.ts` files.
- Never `any` or `as any`. Use a real type, a generic, `unknown`, or `never`.
- Write arrays as `Array<T>` and prefix generics with `T`.
- Check a constant map with `as const satisfies`, so it keeps its literal types.
- Define types at the file root, not inside a function.
- Use `null` for a value the code sets or clears on purpose, and `undefined` for an absent one.

## Imports and exports

Pairs: `examples/typescript/imports-exports.md`

- Named exports, re-exported from an explicit `index.ts`, with types on their own line.
- Import builtins with `node:`, types with `import type`, and relative files with their
  extension.
- Expose the public API through the `"exports"` map and `typesVersions`, and keep it stable.

## Naming and comments

- `camelCase` for files, directories, variables, and functions. `PascalCase` for types and
  components.
- No comments by default. Add one only when the why is not obvious, in the `humanizer` voice.
- Every code change adds or updates tests, as the `testing` rule describes.
