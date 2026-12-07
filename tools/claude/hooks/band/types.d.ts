/**
 * What `gate` would review now: the uncommitted changes, or the branch since it left the default
 * branch.
 */
export type Scope = { kind: 'changes' | 'branch'; files: number; added: number; removed: number }

export type Git = {
  branch: string
  /**
   * The default branch, read from `origin/HEAD`.
   */
  base: string
  isDefault: boolean
  /**
   * The tree has uncommitted or untracked changes.
   */
  isDirty: boolean
  hasUpstream: boolean
  /**
   * Commits ahead of `origin/<base>`.
   */
  ahead: number
  /**
   * Commits not on the remote yet: ahead of the upstream, or of `origin/<base>` without one.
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

export type Band = {
  git: Git | null
  request: Request | null
  draft: Draft | null
  /**
   * The person said yes to a push in this turn.
   */
  canPush: boolean
  /**
   * The request and push row under the branch is shown. A tap on the branch toggles it.
   */
  isExpanded: boolean
  decisions: Decision[]
}

declare module 'claude-code' {
  interface PluginState {
    agents: { band: Band }
  }
}
