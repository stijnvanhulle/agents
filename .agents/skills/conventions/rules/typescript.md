---
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.vue"
---

# TypeScript

ESM TypeScript built with tsdown and tested with Vitest. Single quotes, no semicolons. Each rule
is one line and one pair.

## Functions

Declare a named function with `function`. Keep arrows for callbacks and one-line type guards.

```ts
// Avoid
export const canUseTTY = (): boolean => process.stdout.isTTY

// Prefer
export function canUseTTY(): boolean {
  return process.stdout.isTTY
}
```

A function with two or more parameters takes one destructured object.

```ts
// Avoid
function pick<T>(record: unknown, isValid: (value: unknown) => value is T) {}

// Prefer
function pick<T>({ record, isValid }: { record: unknown; isValid: (value: unknown) => value is T }) {}
```

An exported function states its return type.

```ts
// Avoid
export function parseGitInput(input: string) {}

// Prefer
export function parseGitInput(input: string): GitInput {}
```

Object methods use function syntax, not arrows, so `this` works.

```ts
// Avoid
const storage = { get: (key: string) => this.items[key] }

// Prefer
const storage = { get(key: string) { return this.items[key] } }
```

## Control flow

No `else` or `else if`. Return early from a guard clause.

```ts
// Avoid
if (isQuery) {
  return build(node)
} else {
  return false
}

// Prefer
if (!isQuery) return false
return build(node)
```

Pick one of several values with a lookup object, not a chain of branches.

```ts
// Avoid
if (variant === 'suspense') suffix = 'Suspense'
else if (variant === 'infinite') suffix = 'Infinite'

// Prefer
const suffixes = { query: '', suspense: 'Suspense', infinite: 'Infinite' } as const
const suffix = suffixes[variant]
```

A ternary is the only inline conditional, one level deep. Extract a helper for anything nested.

```ts
// Avoid
const label = isError ? 'failed' : isPending ? 'running' : 'done'

// Prefer
const label = isError ? 'failed' : statusLabel(isPending)
```

Compute a `const` once instead of reassigning a `let`.

```ts
// Avoid
let enabled = true
if (blocked) enabled = false

// Prefer
const enabled = !blocked
```

## Types

Use `type`. Keep `interface` for declaration merging in `.d.ts` files.

```ts
// Avoid
interface ResponseProps { name: string }

// Prefer
type ResponseProps = { name: string }
```

Never `any` or `as any`. Use a real type, a generic, `unknown`, or `never`.

```ts
// Avoid
function isRecord(value: any) {}

// Prefer
function isRecord(value: unknown): value is Record<string, unknown> {}
```

Write arrays as `Array<T>` and prefix generics with `T`.

```ts
// Avoid
function first<K>(items: K[]): K {}

// Prefer
function first<TItem>(items: Array<TItem>): TItem {}
```

Check a constant map with `as const satisfies`, so it keeps its literal types.

```ts
// Avoid
const variants: Record<string, string> = { query: '', suspense: 'Suspense' }

// Prefer
const variants = { query: '', suspense: 'Suspense' } as const satisfies Record<string, string>
```

Define types at the file root, not inside a function.

Use `null` for a value the code sets or clears on purpose, and `undefined` for an absent one.

```ts
// Avoid
let selected: Project | undefined = undefined

// Prefer
let selected: Project | null = null
```

## Imports and exports

Named exports, re-exported from an explicit `index.ts`, with types on their own line.

```ts
// Avoid
export * from './plugin.ts'
export default resolverReactQuery

// Prefer
export { pluginReactQuery } from './plugin.ts'
export type { PluginReactQuery } from './types.ts'
```

Import builtins with `node:`, types with `import type`, and relative files with their extension.

```ts
// Avoid
import path from 'path'
import { Diagnostics, DiagnosticError } from './diagnostics'

// Prefer
import path from 'node:path'
import { Diagnostics } from './diagnostics.ts'
import type { DiagnosticError } from './diagnostics.ts'
```

Expose the public API through the `"exports"` map and `typesVersions`, and keep it stable.

## Naming and comments

- `camelCase` for files, directories, variables, and functions. `PascalCase` for types and
  components.
- No comments by default. Add one only when the why is not obvious, in the `humanizer` voice.
- Every code change adds or updates tests, as the `testing` rule describes.
