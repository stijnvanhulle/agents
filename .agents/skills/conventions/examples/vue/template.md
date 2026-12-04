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
