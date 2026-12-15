/**
 * The branch the band follows, read with git in the folder the band follows.
 */
export type Git = {
  /**
   * The current branch, or `''` on a detached HEAD.
   */
  branch: string
  /**
   * True on the default branch, and on `main` or `master` whatever the default is.
   */
  isProtected: boolean
}

/**
 * An issue draft the `issue` skill shows before it asks.
 */
export type Draft = { where: string; title: string; fields: Record<string, string>; body: string }

/**
 * A picker question the person left unanswered, kept until it is asked again or dropped.
 */
export type Decision = { question: string; header: string; options: Array<{ label: string; description?: string }> }

/**
 * Everything the band and its panes draw, plus the branch the person said yes to a push for.
 */
export type Band = {
  git: Git | null
  /**
   * The branch has a pull request or merge request, so the band hides `Open PR`.
   */
  hasRequest: boolean
  draft: Draft | null
  /**
   * The branch the person said yes to a push for in this turn, or null without a yes.
   */
  pushBranch: string | null
  decisions: Array<Decision>
  /**
   * The folder the band reads when the agent works outside the session folder, such as another
   * worktree, or null for the session folder.
   */
  dir: string | null
}

declare module 'claude-code' {
  interface PluginState {
    agents: { band: Band }
  }
}
