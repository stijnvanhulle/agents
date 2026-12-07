---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "**/*.spec.ts"
  - "**/*.spec.tsx"
---

# Testing

Vitest, colocated as `*.test.ts` or `*.test.tsx` next to the source. A repo on another runner,
such as `node:test`, keeps it, and the other rules apply. Rename any `.spec.*` file you find.
Each line below is a rule. Before you write or review one of these constructs, open its file in
the `conventions` skill for the Avoid and Prefer pairs.

## Writing

Pairs: `examples/testing/writing.md`

- One behavior per case, named for the outcome.
- Start a title with a present-tense verb, such as `returns` or `keeps`, never `should`.
- Name the outer `describe` after the unit under test, and nest at most one level.
- Import every Vitest API from `'vitest'`. Do not rely on globals.
- Build test data with a local factory that takes `overrides: Partial<T> = {}`.
- Put a blank line between cases and before the first `expect` of a case. Keep consecutive
  `expect` lines together.
- Add or update focused tests for every behavior change and refactor.
- Test observable behavior, including logs, errors, authorization decisions, and protocol
  messages, not private details.
- Keep unit tests fast. Performance checks go in `pnpm test:bench`.

## Mocks and setup

Pairs: `examples/testing/mocks-setup.md`

- Spy per test with `using`. Use a module-level `vi.mock` only for a Node builtin or a package.
- Type a mocked import with `vi.mocked(fn)`, not a cast.
- Set env vars and globals with `vi.stubEnv` and `vi.stubGlobal`, and undo them in `afterEach`.
- Write files into a fresh `mkdtemp` directory, and remove it in `afterEach`.
- In a Nuxt app, mount with `mountSuspended` and assert on `wrapper.text()`.
- Isolated and repeatable: no shared mutable state, and clean up side effects in `afterEach`.
- Mock external dependencies (network, filesystem, time), not internal modules.
- Control time with `vi.useFakeTimers()` and `vi.setSystemTime()`.

## Assertions

Pairs: `examples/testing/assertions.md`

- State a whole result inline, and keep snapshots for large generated output.
- Assert a boolean with `toBe(true)` or `toBe(false)`, not `toBeTruthy` or `toBeFalsy`.
- Assert "never called" with `not.toHaveBeenCalled()`.
- Assert a rejection with `await expect(promise).rejects`, matched by `toMatchObject` or
  `toThrow('message')`.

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
