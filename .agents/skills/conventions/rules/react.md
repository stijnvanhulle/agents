---
paths:
  - "**/*.tsx"
---

# React

React and JSX components, on top of the `typescript` rule. Each rule is one line and one pair.

## Component

Declare a component as an exported `function` with destructured props and a return type.

```tsx
// Avoid
export const Response: FC<Props> = (props) => <File name={props.name} />

// Prefer
export function Response({ name, typeName }: ResponseProps): ReactNode {
  return <File name={name} />
}
```

Name the props type `<Component>Props`, export it, and put it right above the component.

```tsx
// Avoid
type Props = { name: string }

// Prefer
export type ResponseProps = {
  name: string
  typeName: string
}
```

Type `children` in the props and pass the rest through.

```tsx
// Avoid
export function Source(props: any) {
  return <kubb-source {...props} />
}

// Prefer
export function Source({ children, ...props }: SourceProps): ReactNode {
  return <kubb-source {...props}>{children}</kubb-source>
}
```

Attach a subcomponent as a static only when it never stands alone.

```tsx
// Avoid
export function FileImport(props: FileImportProps): ReactNode {}

// Prefer
function FileImport(props: FileImportProps): ReactNode {}

File.Import = FileImport
```

## Logic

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

## Files

- One exported component per file, named `PascalCase.tsx` after it.
- Templates and other non-component `.tsx` files are `camelCase.tsx`.
