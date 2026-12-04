---
paths:
  - "**/*.vue"
---

# Vue

Vue 3 with the Composition API, on top of the `typescript` rule. Each rule is one line and one
pair.

## Component

Order the blocks script, template, style, and always use `<script setup lang="ts">`.

```vue
<!-- Avoid -->
<template><DashboardPage /></template>
<script lang="ts">
export default defineComponent({})
</script>

<!-- Prefer -->
<script setup lang="ts">
import { DashboardPage } from '@/pages/dashboard'
</script>

<template>
  <DashboardPage />
</template>
```

Declare props by type, and destructure them when one needs a default.

```ts
// Avoid
const props = defineProps({ count: { type: Number, default: 6 } })

// Prefer
const { count = 6 } = defineProps<{
  /** How many rows the skeleton shows. */
  count?: number
}>()
```

Declare emits with the named-tuple syntax.

```ts
// Avoid
const emit = defineEmits(['update:open', 'confirm'])

// Prefer
const emit = defineEmits<{
  'update:open': [value: boolean]
  confirm: []
}>()
```

Use `defineModel` for a two-way value instead of a prop and an emit.

```ts
// Avoid
const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

// Prefer
const code = defineModel<string>({ required: true })
```

## State

Hold state in `ref`, derive it with `computed`, and keep `reactive` and `watch` for the rare
case.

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

## Composables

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

## Template

Use the UI library's component before you write or wrap one, and import it explicitly.

```vue
<!-- Avoid -->
<button class="rounded bg-primary px-3 py-1" @click="save">Save</button>

<!-- Prefer -->
<script setup lang="ts">
import { UButton } from '#components'
</script>

<template>
  <UButton label="Save" @click="save" />
</template>
```

Style with utility classes, and bind a conditional class with `&&`, an array, or an object.

```vue
<!-- Avoid -->
<section :style="{ display: wide ? 'grid' : 'block' }">

<!-- Prefer -->
<section class="grid gap-3" :class="wide && 'xl:grid-cols-4'">
```

## Files

- Components are `PascalCase.vue`. Route and layout files keep the framework's lowercase names.
- A route file is a thin adapter that renders one page component.
- A test sits next to its component, as `DashboardPage.test.ts`.
