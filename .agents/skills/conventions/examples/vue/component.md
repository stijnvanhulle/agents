# Vue: component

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

Type props with an inline object in `defineProps<{...}>()`, and destructure them when one needs a
default.

```ts
// Avoid
type SkeletonProps = { count?: number }
const props = withDefaults(defineProps<SkeletonProps>(), { count: 6 })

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

Put the `define*` macros straight after the imports, before any state or function.

```ts
// Avoid
import { computed, ref } from 'vue'

const open = ref(false)
const { title } = defineProps<{ title: string }>()

// Prefer
import { computed, ref } from 'vue'

const { title } = defineProps<{ title: string }>()

const open = ref(false)
```

Group the rest of the script by kind, in the order state, `computed`, functions, with one blank
line between groups.

```ts
// Avoid
const theme = ref('light')
function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
}
const slowestPlugin = computed(() => report.timings[0])
const fileCount = computed(() => pluginFiles.reduce((total, group) => total + group.files.length, 0))

// Prefer
const theme = ref('light')

const fileCount = computed(() => pluginFiles.reduce((total, group) => total + group.files.length, 0))
const slowestPlugin = computed(() => report.timings[0])

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
}
```
