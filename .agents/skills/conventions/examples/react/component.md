# React: component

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

Order a component body: hooks and derived values, effects, handlers, then the `return`. Put a
blank line around each effect and each handler.

```tsx
// Avoid
export function InviteDialog({ teamId, onClose }: InviteDialogProps): ReactNode {
  const { t } = useTranslation()
  function handleSubmit() {
    if (isValid) onClose()
  }
  const [email, setEmail] = useState('')
  const isValid = email.includes('@')
  useEffect(() => {
    setEmail('')
  }, [teamId])
  return <EmailDialog title={t('invite')} value={email} onChange={setEmail} onSubmit={handleSubmit} />
}

// Prefer
export function InviteDialog({ teamId, onClose }: InviteDialogProps): ReactNode {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const isValid = email.includes('@')

  useEffect(() => {
    setEmail('')
  }, [teamId])

  function handleSubmit() {
    if (isValid) onClose()
  }

  return <EmailDialog title={t('invite')} value={email} onChange={setEmail} onSubmit={handleSubmit} />
}
```
