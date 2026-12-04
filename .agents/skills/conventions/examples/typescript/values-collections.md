# TypeScript: values and collections

Loop with `for...of`, not `.forEach`.

```ts
// Avoid
files.forEach((file) => identity.update(file))

// Prefer
for (const file of files) identity.update(file)
```

Fall back with `??`. Use `||` only when `''` or `0` should fall back too.

```ts
// Avoid
const entries = node.properties || []

// Prefer
const entries = node.properties ?? []
```

Use a `Map` for a dictionary filled at runtime, and `[...new Set(items)]` to remove duplicates.

```ts
// Avoid
const projects: Record<string, ProjectConfig> = {}
const unique = files.filter((file, index) => files.indexOf(file) === index)

// Prefer
const projects = new Map<string, ProjectConfig>()
const unique = [...new Set(files)]
```

Build strings with template literals, not `+`.

```ts
// Avoid
throw new Error('Missing header in "' + header + '"')

// Prefer
throw new Error(`Missing header in "${header}"`)
```

Use the modern built-in: `.at(-1)`, `Object.hasOwn`, `.includes`, `structuredClone`,
`Number.parseInt`.

```ts
// Avoid
const last = lines[lines.length - 1]
if (record.hasOwnProperty(key)) {}

// Prefer
const last = lines.at(-1)
if (Object.hasOwn(record, key)) {}
```

Write a large number with `_` separators, and put the unit in a duration name.

```ts
// Avoid
const HEARTBEAT_INTERVAL = 30000

// Prefer
const HEARTBEAT_INTERVAL_MS = 30_000
```
