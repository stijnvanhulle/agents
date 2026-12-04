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

## Logic

Pairs: `examples/react/logic.md`

- Keep logic out of the JSX, in a plain function in the same file.
- A function named `use*` is a hook or a composable. Give a plain helper a verb name.

## Files

- One exported component per file, named `PascalCase.tsx` after it.
- Templates and other non-component `.tsx` files are `camelCase.tsx`.
