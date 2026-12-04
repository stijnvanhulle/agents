# TypeScript: control flow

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

Put a blank line before a `return` that follows another statement.

```ts
// Avoid
const config = await readConfig(path)
return validate(config)

// Prefer
const config = await readConfig(path)

return validate(config)
```
