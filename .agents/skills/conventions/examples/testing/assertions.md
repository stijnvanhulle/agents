# Testing: assertions

State a whole result inline, and keep snapshots for large generated output.

```ts
// Avoid
expect(result).toMatchSnapshot()

// Prefer
expect(result).toStrictEqual({ name: 'Pet', nullable: true })
```

Assert a boolean with `toBe(true)` or `toBe(false)`, not `toBeTruthy` or `toBeFalsy`.

```ts
// Avoid
expect(isDisabled()).toBeTruthy()

// Prefer
expect(isDisabled()).toBe(true)
```

Assert "never called" with `not.toHaveBeenCalled()`.

```ts
// Avoid
expect(spawn).toHaveBeenCalledTimes(0)

// Prefer
expect(spawn).not.toHaveBeenCalled()
```

Assert a rejection with `await expect(promise).rejects`, matched by `toMatchObject` or
`toThrow('message')`.

```ts
// Avoid
try {
  await build({ plugins: [escapingPlugin] })
} catch (error) {
  expect(error).toBeDefined()
}

// Prefer
await expect(build({ plugins: [escapingPlugin] })).rejects.toMatchObject({ code: 'pathTraversal' })
```
