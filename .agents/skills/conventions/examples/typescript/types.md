# TypeScript: types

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

Use `null` for a value the code sets or clears on purpose, and `undefined` for an absent one.

```ts
// Avoid
let selected: Project | undefined = undefined

// Prefer
let selected: Project | null = null
```

No `enum`. Use a union of string literals, or an `as const` object when you need the values.

```ts
// Avoid
enum Casing { Camel = 'camelCase', Pascal = 'pascalCase' }

// Prefer
type Casing = 'camelCase' | 'pascalCase'
```

A class keeps private state in `#fields`, never behind the `private` keyword.

```ts
// Avoid
private tagParents = new Map<string, string>()

// Prefer
#tagParents = new Map<string, string>()
```
