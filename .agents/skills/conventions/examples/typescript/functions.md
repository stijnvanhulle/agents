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

Let a user declare a config, a plugin, or a template through `defineX`, which takes the definition
and returns it typed.

```ts
// Avoid
export const plugin: PluginDefinition = { name: 'plugin-ts', install() {} }

// Prefer
export function definePlugin<TOptions>(definition: PluginDefinition<TOptions>): Plugin<TOptions> {
  return { kind: 'plugin', ...definition }
}

export const plugin = definePlugin({ name: 'plugin-ts', install() {} })
```

Hand out state and behavior through `createX`, which returns an instance of a class that stays
private to the file. Reach for it before a bag of loose functions, and never make a caller write
`new`.

```ts
// Avoid
export class WorkerLog {
  constructor(options: WorkerLogOptions) {}
}
const log = new WorkerLog({ path })

// Prefer
class WorkerLog {
  #path: string

  constructor({ path }: WorkerLogOptions) {
    this.#path = path
  }

  write(line: string): void {}
}

export function createWorkerLog(options: WorkerLogOptions): WorkerLog {
  return new WorkerLog(options)
}

const log = createWorkerLog({ path })
```
