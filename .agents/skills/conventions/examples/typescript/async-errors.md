# TypeScript: async and errors

Use `async` and `await`, not `.then` chains.

```ts
// Avoid
return readConfig(path).then((config) => validate(config))

// Prefer
const config = await readConfig(path)

return validate(config)
```

Name a caught value `error`, and leave the binding out when you do not use it.

```ts
// Avoid
try { return JSON.parse(text) } catch (e) { return null }

// Prefer
try {
  return JSON.parse(text)
} catch {
  return null
}
```

Name an error class `XError`, set its `name`, and start the message with a capital letter.

```ts
// Avoid
class NotPublicAddress extends Error {}
throw new NotPublicAddress('address is not public')

// Prefer
class NotPublicAddressError extends Error {
  override name = 'NotPublicAddressError'
}

throw new NotPublicAddressError('Address is not public')
```

In a CLI, set `process.exitCode` instead of calling `process.exit()`, so pending work can finish.

```ts
// Avoid
process.exit(1)

// Prefer
process.exitCode = 1
```
