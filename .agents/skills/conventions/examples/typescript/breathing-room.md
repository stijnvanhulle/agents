# TypeScript: breathing room

Group a function body into steps, such as read, compute, and write, with one blank line between
steps.

```ts
// Avoid
export function findCircularSchemas(schemas: ReadonlyArray<SchemaNode>): Set<string> {
  const graph = new Map<string, ReadonlySet<string>>()
  for (const schema of schemas) {
    if (schema.name) graph.set(schema.name, collectSchemaRefs(schema))
  }
  const circular = createCycleFinder(graph).find()
  return new Set([...graph.keys()].filter((name) => circular.has(name)))
}

// Prefer
export function findCircularSchemas(schemas: ReadonlyArray<SchemaNode>): Set<string> {
  const graph = new Map<string, ReadonlySet<string>>()
  for (const schema of schemas) {
    if (schema.name) graph.set(schema.name, collectSchemaRefs(schema))
  }

  const circular = createCycleFinder(graph).find()

  return new Set([...graph.keys()].filter((name) => circular.has(name)))
}
```

Keep the lines of one step together: consecutive `const` lines, consecutive calls, a `const` with
the `if` that checks it, and one-line guards.

```ts
// Avoid
const kind = getInputKind(input)

if (kind === 'inline') return { type: 'data', data: input, root: resolve(config.root) }

if (kind === 'url' || kind === 'git') return { type: 'path', path: input }

return { type: 'path', path: resolve(config.root, input) }

// Prefer
const kind = getInputKind(input)
if (kind === 'inline') return { type: 'data', data: input, root: resolve(config.root) }
if (kind === 'url' || kind === 'git') return { type: 'path', path: input }

return { type: 'path', path: resolve(config.root, input) }
```

Put a blank line before a `return` that follows another statement.

```ts
// Avoid
const keys = Object.keys(input)
return keys.length > 0 && keys.every((key) => legacyInputKeys.includes(key))

// Prefer
const keys = Object.keys(input)

return keys.length > 0 && keys.every((key) => legacyInputKeys.includes(key))
```

Put a blank line after a multi-line block, such as an `if`, a loop, or a `try`, before the next
statement.

```ts
// Avoid
for (const config of configs) {
  if (!(await Kubb.isUpToDate(config))) return false
}
return true

// Prefer
for (const config of configs) {
  if (!(await Kubb.isUpToDate(config))) return false
}

return true
```

Put a blank line after the imports, around every function and class, and between class methods.
Keep class fields together.

```ts
// Avoid
import type { Hookable, KubbHooks } from '@kubb/core'
class BuildTracker {
  #current = createSnapshot()
  constructor(hooks: Hookable<KubbHooks>) {
    hooks.hook('kubb:generate:schema', (node) => {
      if (node.name) this.#current.schemas.add(node.name)
    })
  }
  take(): BuildSnapshot {
    const snapshot = this.#current
    this.#current = createSnapshot()

    return snapshot
  }
}

// Prefer
import type { Hookable, KubbHooks } from '@kubb/core'

class BuildTracker {
  #current = createSnapshot()

  constructor(hooks: Hookable<KubbHooks>) {
    hooks.hook('kubb:generate:schema', (node) => {
      if (node.name) this.#current.schemas.add(node.name)
    })
  }

  take(): BuildSnapshot {
    const snapshot = this.#current
    this.#current = createSnapshot()

    return snapshot
  }
}
```
