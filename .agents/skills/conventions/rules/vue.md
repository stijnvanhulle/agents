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
- Type props with an inline object in `defineProps<{...}>()`, and destructure them when one
  needs a default.
- Declare emits with the named-tuple syntax.
- Use `defineModel` for a two-way value instead of a prop and an emit.
- Put the `define*` macros straight after the imports, before any state or function.
- Group the rest of the script by kind, in the order state, `computed`, functions, with one
  blank line between groups.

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
- Write props and listeners in kebab-case in a template.
- Order attributes: `v-if` or `v-for` first, `:key` right after `v-for`, and `@` listeners last.
- Key every `v-for` by a stable id, never the index.
- Use the `#name` slot shorthand, not `v-slot:`.
- Give every icon-only button an `aria-label`.
- Wrap a CSS animation in `@media (prefers-reduced-motion: no-preference)`.

## Nuxt app

Apply these only when the project uses Nuxt, Pinia, TanStack Query, Nuxt UI, or Feature-Sliced
Design.

Pairs: `examples/vue/nuxt-app.md`

- Import Vue APIs from `'vue'` and Nuxt composables from `#app`, not through auto-imports.
- Write a Pinia store as a setup store named `useXStore`, and read it through the store object.
- Wrap a query in `useXQuery` in the slice's `api/` folder, with a key from the `queryKeys`
  factory and a computed `enabled`.
- Color with semantic tokens and the `color` and `variant` props, not palette shades or `dark:`.
- Import relatively inside a slice, and from another slice only through its `index.ts`.
- Put `definePageMeta` in the route file and `useHead` in the page component it renders.
- Link inside the app with `to`, and navigate in code with `navigateTo`.

## Files

- Components are `PascalCase.vue`. Route and layout files keep the framework's lowercase names.
- A route file is a thin adapter that renders one page component.
- A test sits next to its component, as `DashboardPage.test.ts`.
