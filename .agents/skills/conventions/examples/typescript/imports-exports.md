# TypeScript: imports and exports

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
