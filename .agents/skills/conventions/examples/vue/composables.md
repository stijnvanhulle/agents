# Vue: composables

A composable is an exported `function useX()` in its own `useX.ts`, and returns a plain object.

```ts
// Avoid
export default () => {
  const limitReached = ref(false)
  return limitReached
}

// Prefer
export function useAgentLimits() {
  const limitReached = computed(() => usage.value.length >= limit.value)

  return { limitReached }
}
```

Take arguments as `MaybeRefOrGetter` and read them with `toValue`.

```ts
// Avoid
export function useRunsQuery(projectId: string) {}

// Prefer
export function useRunsQuery(projectId: MaybeRefOrGetter<string>) {
  const id = computed(() => toValue(projectId))
}
```
