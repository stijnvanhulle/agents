# Vue: state

Hold state in `ref`, derive it with `computed`, and keep `reactive` and `watch` for the rare case.

```ts
// Avoid
const state = reactive({ usage: [] })
watch(quota, (value) => { state.usage = inUse(value) })

// Prefer
const usage = computed(() => (quota.value ? inUse(quota.value) : []))
```

Keep the whole query object, and read its state where you use it.

```ts
// Avoid
const { data, isLoading } = useAgentsQuery()

// Prefer
const agentsQuery = useAgentsQuery()
const agents = computed(() => agentsQuery.data.value ?? [])
```
