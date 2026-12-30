/**
 * An issue draft the `issue` skill shows before it asks.
 */
export type Draft = { where: string; title: string; fields: Record<string, string>; body: string }

/**
 * The draft the Draft pane draws, or null before the `issue` skill shows one.
 */
export type Guards = { draft: Draft | null }

declare module 'claude-code' {
  interface PluginState {
    agents: { guards: Guards }
  }
}
