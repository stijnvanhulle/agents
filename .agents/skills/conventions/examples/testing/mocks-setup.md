# Testing: mocks and setup

Spy per test with `using`. Use a module-level `vi.mock` only for a Node builtin or a package.

```ts
// Avoid
vi.mock('./fetchSpec.ts')
beforeEach(() => vi.mocked(fetchSpec).mockReset())

// Prefer
it('retries once when the fetch fails', async () => {
  using _ = vi.spyOn(api, 'fetchSpec').mockRejectedValueOnce(new Error('offline'))
})
```

Type a mocked import with `vi.mocked(fn)`, not a cast.

```ts
// Avoid
;(spawn as Mock).mockReset()

// Prefer
vi.mocked(spawn).mockReset()
```

Set env vars and globals with `vi.stubEnv` and `vi.stubGlobal`, and undo them in `afterEach`.

```ts
// Avoid
beforeEach(() => {
  process.env.KUBB_HOME = kubbHome
})

// Prefer
beforeEach(() => void vi.stubEnv('KUBB_HOME', kubbHome))
afterEach(() => void vi.unstubAllEnvs())
```

Write files into a fresh `mkdtemp` directory, and remove it in `afterEach`.

```ts
// Avoid
const dir = join(__dirname, 'tmp')
await writeFile(join(dir, 'kubb.config.ts'), source)

// Prefer
let dir: string

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'kubb-cfg-'))
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})
```

In a Nuxt app, mount with `mountSuspended` and assert on `wrapper.text()`.

```ts
// Avoid
const wrapper = mount(RunStatusBadge, { props: { status } })
expect(wrapper.find('[data-testid="label"]').exists()).toBe(true)

// Prefer
const wrapper = await mountSuspended(RunStatusBadge, { props: { status } })

expect(wrapper.text()).toBe(label)
```
