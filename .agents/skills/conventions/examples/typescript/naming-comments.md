# TypeScript: naming and comments

Name a function that returns a boolean `isX`, `hasX`, `canX`, or `shouldX`, and make it a type
guard when it narrows.

```ts
// Avoid
function typeLiteral(type: TypeExpression): boolean {}

// Prefer
function isTypeLiteral(type: TypeExpression): type is TypeLiteralNode {}
```

Name an options type `XOptions` and a factory `createX`.

```ts
// Avoid
type StorageArgs = { root: string }
function makeStorage(args: StorageArgs): Storage {}

// Prefer
type StorageOptions = { root: string }
function createStorage(options: StorageOptions): Storage {}
```
