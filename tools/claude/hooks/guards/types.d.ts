/**
 * An issue draft the `issue` skill shows before it asks.
 */
export type Draft = { where: string; title: string; fields: Record<string, string>; body: string }

/**
 * What the guards remember between tool calls, plus the draft the Draft pane draws.
 */
export type Guards = {
  draft: Draft | null
  /**
   * The branch the person said yes to a push for in this turn, or null without a yes.
   */
  pushBranch: string | null
  /**
   * The folder the agent works in when it is outside the session folder, such as another
   * worktree, or null for the session folder. A push yes without a branch name is for the branch
   * checked out there.
   */
  dir: string | null
}

declare module 'claude-code' {
  interface PluginState {
    agents: { guards: Guards }
  }
}
