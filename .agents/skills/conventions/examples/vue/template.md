# Vue: template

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

Write props and listeners in kebab-case in a template.

```vue
<!-- Avoid -->
<QueryBoundary :query="runsQuery" errorTitle="Could not load runs" @updateSearch="onSearch" />

<!-- Prefer -->
<QueryBoundary :query="runsQuery" error-title="Could not load runs" @update-search="onSearch" />
```

Order attributes: `v-if` or `v-for` first, `:key` right after `v-for`, and `@` listeners last.

```vue
<!-- Avoid -->
<li class="flex gap-3 py-3" @click="open(item)" :key="item.id" v-for="item in items">

<!-- Prefer -->
<li v-for="item in items" :key="item.id" class="flex gap-3 py-3" @click="open(item)">
```

Key every `v-for` by a stable id, never the index.

```vue
<!-- Avoid -->
<li v-for="(item, index) in items" :key="index">

<!-- Prefer -->
<li v-for="item in items" :key="item.id">
```

Use the `#name` slot shorthand, not `v-slot:`.

```vue
<!-- Avoid -->
<template v-slot:status-cell="{ row }">

<!-- Prefer -->
<template #status-cell="{ row }">
```

Give every icon-only button an `aria-label`.

```vue
<!-- Avoid -->
<UButton icon="i-iconoir-download" color="neutral" variant="outline" />

<!-- Prefer -->
<UButton icon="i-iconoir-download" :aria-label="`Download ${snapshot.name}`" color="neutral" variant="outline" />
```

Wrap a CSS animation in `@media (prefers-reduced-motion: no-preference)`.

```css
/* Avoid */
.spark i { animation: spark-grow 0.6s both; }

/* Prefer */
@media (prefers-reduced-motion: no-preference) {
  .spark i { animation: spark-grow 0.6s both; }
}
```
