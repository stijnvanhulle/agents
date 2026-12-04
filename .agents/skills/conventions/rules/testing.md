---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.spec.ts"
  - "**/*.spec.tsx"
---

# Testing

Vitest, colocated as `*.test.ts` or `*.test.tsx` next to the source. Rename any `.spec.*` file
you find.

## Writing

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

Spy per test with `using`, not a module-level mock with a reset.

```ts
// Avoid
vi.mock('./fetchSpec.ts')
beforeEach(() => vi.mocked(fetchSpec).mockReset())

// Prefer
it('retries once when the fetch fails', async () => {
  using _ = vi.spyOn(api, 'fetchSpec').mockRejectedValueOnce(new Error('offline'))
})
```

State a whole result inline, and keep snapshots for large generated output.

```ts
// Avoid
expect(result).toMatchSnapshot()

// Prefer
expect(result).toStrictEqual({ name: 'Pet', nullable: true })
```

- Add or update focused tests for every behavior change and refactor.
- Isolated and repeatable: no shared mutable state, and clean up side effects in `afterEach`.
- Mock external dependencies (network, filesystem, time), not internal modules.
- Control time with `vi.useFakeTimers()` and `vi.setSystemTime()`.
- Test observable behavior, including logs, errors, authorization decisions, and protocol
  messages, not private details.
- Keep unit tests fast. Performance checks go in `pnpm test:bench`.

## Assertions

| Value | Matcher |
| --- | --- |
| A primitive | `toBe()` |
| A whole object or array | Prefer `toStrictEqual(literal)` (or `toEqual`): it states the result inline, and `toStrictEqual` catches extra or undefined keys |
| One aspect | `toHaveLength`, `toContain`, a single-field `toEqual`, or `toMatchObject` for a partial shape. No snapshots |
| Large generated output only, where a hand-written literal is impractical | `toMatchInlineSnapshot()` or `toMatchFileSnapshot()` |

## Running

- `pnpm test`, `pnpm test "<name>"` for one test, `pnpm test:bench` for benchmarks.
- Before merging, tests pass and `pnpm typecheck` (across packages) and `pnpm lint` are clean.
  Run both after moving files or changing imports.
- For a flaky test, re-run CI and check the logs for an environment-specific failure.
