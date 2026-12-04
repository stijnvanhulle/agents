# Vue: nuxt app

Import Vue APIs from `'vue'` and Nuxt composables from `#app`, not through auto-imports.

```ts
// Avoid
const route = useRoute()
const open = ref(false)

// Prefer
import { useRoute } from '#app'
import { ref } from 'vue'

const route = useRoute()
const open = ref(false)
```

Write a Pinia store as a setup store named `useXStore`, and read it through the store object.

```ts
// Avoid
const { agents, handleAgentConnected } = useAgentStore()

// Prefer
const agentStore = useAgentStore()
void agentStore.handleAgentConnected(agent.id)
```

Wrap a query in `useXQuery` in the slice's `api/` folder, with a key from the `queryKeys` factory
and a computed `enabled`.

```ts
// Avoid, inline in a component
const runsQuery = useQuery({ queryKey: ['runs', organizationId.value], queryFn: () => listRuns() })

// Prefer, in api/useRunsQuery.ts
export function useRunsQuery() {
  return useQuery({
    queryKey: computed(() => queryKeys.runs.byOrganization(organizationId.value ?? null)),
    queryFn: () => listRuns(),
    enabled: computed(() => Boolean(organizationId.value)),
  })
}
```

Color with semantic tokens and the `color` and `variant` props, not palette shades or `dark:`.

```vue
<!-- Avoid -->
<p class="text-sm text-gray-500 dark:text-gray-400">{{ errorTitle }}</p>
<UButton class="bg-red-600 text-white" />

<!-- Prefer -->
<p class="text-sm text-muted">{{ errorTitle }}</p>
<UButton color="error" variant="solid" />
```

Import relatively inside a slice, and from another slice only through its `index.ts`.

```ts
// Avoid
import { useLeaveOrganization } from '@/features/leave-organization/model/useLeaveOrganization'
import InviteMemberModal from '@/pages/settings/ui/members/InviteMemberModal.vue'

// Prefer
import { useLeaveOrganization } from '@/features/leave-organization'
import InviteMemberModal from './InviteMemberModal.vue'
```

Put `definePageMeta` in the route file and `useHead` in the page component it renders.

```ts
// Avoid, in routes/runs.vue
definePageMeta({ can: 'run:manage' })
useHead({ title: 'Runs' })

// Prefer, in routes/runs.vue
definePageMeta({ can: 'run:manage' })

// and in pages/runs/ui/RunsPage.vue
useHead({ title: 'Runs' })
```

Link inside the app with `to`, and navigate in code with `navigateTo`.

```vue
<!-- Avoid -->
<a href="/runs">Runs</a>
<script setup lang="ts">
router.push('/runs')
</script>

<!-- Prefer -->
<UButton to="/runs">Runs</UButton>
<script setup lang="ts">
await navigateTo('/runs')
</script>
```
