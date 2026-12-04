---
paths:
  - "**/*.vue"
---

# Vue

Vue 3 with the Composition API, on top of the `typescript` rule. Each line is a rule. Before you
write or review one of these constructs, open its file in the `conventions` skill for the Avoid
and Prefer pairs.

## Component

Pairs: `examples/vue/component.md`

- Order the blocks script, template, style, and always use `<script setup lang="ts">`.
- Declare props by type, and destructure them when one needs a default.
- Declare emits with the named-tuple syntax.
- Use `defineModel` for a two-way value instead of a prop and an emit.
- <!-- Prefer --> <script setup lang="ts"> import { DashboardPage } from '@/pages/dashboard'
  </script>

## State

Pairs: `examples/vue/state.md`

- Hold state in `ref`, derive it with `computed`, and keep `reactive` and `watch` for the rare
  case.
- Keep the whole query object, and read its state where you use it.

## Composables

Pairs: `examples/vue/composables.md`

- A composable is an exported `function useX()` in its own `useX.ts`, and returns a plain
  object.
- Take arguments as `MaybeRefOrGetter` and read them with `toValue`.

## Template

Pairs: `examples/vue/template.md`

- Use the UI library's component before you write or wrap one, and import it explicitly.
- Style with utility classes, and bind a conditional class with `&&`, an array, or an object.
- <!-- Prefer --> <script setup lang="ts"> import { UButton } from '#components' </script>

## Files

- Components are `PascalCase.vue`. Route and layout files keep the framework's lowercase names.
- A route file is a thin adapter that renders one page component.
- A test sits next to its component, as `DashboardPage.test.ts`.
