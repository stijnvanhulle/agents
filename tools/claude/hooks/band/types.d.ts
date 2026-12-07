/**
 * What `gate` would review now: the uncommitted changes, or the branch since it left the default
 * branch.
 */
export type Scope = { files: number; added: number; removed: number }

/**
 * The repo state the band draws, read from `git status` in the folder the band follows.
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
  /**
   * The tree has uncommitted or untracked changes.
   */
  isDirty: boolean
  /**
   * The branch tracks a remote branch that still exists.
   */
  hasUpstream: boolean
  /**
   * Commits ahead of `origin/<default branch>`.
   */
  ahead: number
  /**
   * Commits not on the remote yet: ahead of the upstream, or of `origin/<default branch>` without one.
   */
  unpushed: number
  scope: Scope
}

export type Ci = 'passed' | 'failed' | 'running' | 'none'

/**
 * The branch's pull request or merge request. `ref` is `#12` on GitHub and `!12` on GitLab, and
 * `url` comes from `gh` or `glab`, never built by hand.
 */
export type Request = { ref: string; url: string; state: string; ci: Ci; checks: string }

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
  request: Request | null
  draft: Draft | null
  /**
   * The branch the person said yes to a push for in this turn, or null without a yes.
   */
  pushBranch: string | null
  /**
   * The details row under the branch is shown: ahead count, diff scope, request, and push.
   */
  isExpanded: boolean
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
