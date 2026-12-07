---
paths:
  - "**/*.tsx"
---

# React

React and JSX components, on top of the `typescript` rule. Each line is a rule. Before you write
or review one of these constructs, open its file in the `conventions` skill for the Avoid and
Prefer pairs.

## Component

Pairs: `examples/react/component.md`

- Declare a component as an exported `function` with destructured props and a return type.
- Name the props type `<Component>Props`, export it, and put it right above the component.
- Type `children` in the props and pass the rest through.
- Attach a subcomponent as a static only when it never stands alone.
- Order a component body: hooks and derived values, effects, handlers, then the `return`. Put a
  blank line around each effect and each handler.

## Logic

Pairs: `examples/react/logic.md`

- Keep logic out of the JSX, in a plain function in the same file.
- A function named `use*` is a hook or a composable. Give a plain helper a verb name.

## JSX

Pairs: `examples/react/jsx.md`

- Group siblings with `<>...</>`, not `Fragment`.
- Pass a true boolean prop as a bare attribute, and name a new one without an `is` or `has`
  prefix. Keep the name of an existing prop.
- Render optional output with `{condition && <X />}`, not a ternary that ends in `null`.
- Bail out with a one-line `if (!x) return null` before the JSX.
- Key a mapped element by a stable id, never the index.

## Files

- One exported component per file, named `PascalCase.tsx` after it.
- Templates and other non-component `.tsx` files are `camelCase.tsx`.
