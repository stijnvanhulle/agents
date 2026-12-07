# Testing: writing

One behavior per case, named for the outcome.

```ts
// Avoid
it('works', () => {
  expect(parse('a')).toBe('A')
  expect(parse('')).toBeNull()
})

// Prefer
it('returns null when the input is empty', () => {
  expect(parse('')).toBeNull()
})
```

Start a title with a present-tense verb, such as `returns` or `keeps`, never `should`.

```ts
// Avoid
it('should return true when the host is unreachable', () => {})

// Prefer
it('returns true when the host is unreachable', () => {})
```

Name the outer `describe` after the unit under test, and nest at most one level.

```ts
// Avoid
describe('telemetry tests', () => {
  describe('disabled', () => {
    describe('when the env var is set', () => {})
  })
})

// Prefer
describe('isDisabled', () => {
  it('returns true when the env var is set', () => {})
})
```

Import every Vitest API from `'vitest'`. Do not rely on globals.

```ts
// Avoid
describe('isDisabled', () => {})

// Prefer
import { afterEach, describe, expect, it, vi } from 'vitest'

describe('isDisabled', () => {})
```

Build test data with a local factory that takes `overrides: Partial<T> = {}`.

```ts
// Avoid
const config = { root: '.', input: { path: 'petStore.yaml' }, output: { path: 'gen' }, plugins: [] }
const other = { root: '.', input: { path: 'petStore.yaml' }, output: { path: 'dist' }, plugins: [] }

// Prefer
function makeConfig(overrides: Partial<Config> = {}): Config {
  return { root: '.', input: { path: 'petStore.yaml' }, output: { path: 'gen' }, plugins: [], ...overrides }
}

const other = makeConfig({ output: { path: 'dist' } })
```

Put a blank line between cases and before the first `expect` of a case. Keep consecutive `expect`
lines together.

```ts
// Avoid
it('applies follow to union members of an enum-like union', () => {
  const status = createSchema({ type: 'enum', name: 'Status', enumValues: ['a'] })
  const union = createSchema({ type: 'union', members: [refTo(status), refTo(status)] })
  expect(is(union, 'enumLike')).toBe(false)

  expect(is(union, 'enumLike', { follow: ['ref'] })).toBe(true)
})
it('stops on a ref cycle', () => {})

// Prefer
it('applies follow to union members of an enum-like union', () => {
  const status = createSchema({ type: 'enum', name: 'Status', enumValues: ['a'] })
  const union = createSchema({ type: 'union', members: [refTo(status), refTo(status)] })

  expect(is(union, 'enumLike')).toBe(false)
  expect(is(union, 'enumLike', { follow: ['ref'] })).toBe(true)
})

it('stops on a ref cycle', () => {})
```
