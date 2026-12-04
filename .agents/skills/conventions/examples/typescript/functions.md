# TypeScript: functions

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
