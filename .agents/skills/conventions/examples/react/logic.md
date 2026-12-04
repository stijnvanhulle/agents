# React: logic

Keep logic out of the JSX, in a plain function in the same file.

```tsx
// Avoid
return <Type name={suspense ? (infinite ? 'A' : 'B') : 'C'} />

// Prefer
function hookTypeName({ suspense, infinite }: HookTypeOptions): string {}

return <Type name={hookTypeName({ suspense, infinite })} />
```

A function named `use*` is a hook or a composable. Give a plain helper a verb name.

```tsx
// Avoid
function useEnumNames(node: EnumNode): EnumNames {}

// Prefer
function resolveEnumNames(node: EnumNode): EnumNames {}
```
