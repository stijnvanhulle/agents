# React: jsx

Group siblings with `<>...</>`, not `Fragment`.

```tsx
// Avoid
<Fragment>
  <File.Import name="z" path="zod" />
  <File.Source>{code}</File.Source>
</Fragment>

// Prefer
<>
  <File.Import name="z" path="zod" />
  <File.Source>{code}</File.Source>
</>
```

Pass a true boolean prop as a bare attribute, and name a new one without an `is` or `has` prefix.
Keep the name of an existing prop.

```tsx
// Avoid
<Function name={name} isExported={true} isAsync={true} />

// Prefer
<Function name={name} export async />
```

Render optional output with `{condition && <X />}`, not a ternary that ends in `null`.

```tsx
// Avoid
{headers ? <Type name={headers.name}>{headers.type}</Type> : null}

// Prefer
{headers && <Type name={headers.name}>{headers.type}</Type>}
```

Bail out with a one-line `if (!x) return null` before the JSX.

```tsx
// Avoid
return ast.http.isOperation(node) ? <Function name={name} /> : null

// Prefer
if (!ast.http.isOperation(node)) return null

return <Function name={name} />
```

Key a mapped element by a stable id, never the index.

```tsx
// Avoid
{imports.map(({ file, name }, index) => (
  <File.Import key={index} name={name} path={runtimePath(file)} />
))}

// Prefer
{imports.map(({ file, name }) => (
  <File.Import key={name} name={name} path={runtimePath(file)} />
))}
```
