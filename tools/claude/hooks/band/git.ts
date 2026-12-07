import type { Ci, Request, Scope } from './types'

/**
 * A git call found in a shell line: its subcommand, the words after it, and the folder it runs in
 * when `-C` or an earlier `cd` names one.
 */
export type GitCall = { sub: string; args: string[]; dir?: string }

const PASSED = new Set(['SUCCESS', 'NEUTRAL', 'SKIPPED'])
const FAILED = new Set(['FAILURE', 'ERROR', 'CANCELLED', 'TIMED_OUT', 'ACTION_REQUIRED', 'STARTUP_FAILURE'])

/**
 * Reads `git status --porcelain=v2 --branch`.
 *
 * @example
 * parseStatus('# branch.head main\n# branch.ab +2 -0\n? new.ts\n')
 * // { branch: 'main', hasUpstream: false, ahead: 2, changed: 0, untracked: 1 }
 */
export function parseStatus(text: string) {
  const lines = text.split('\n')
  const header = (key: string) => lines.find(line => line.startsWith(`# branch.${key} `))?.slice(`# branch.${key} `.length)
  const ab = /^\+(\d+) -\d+$/.exec(header('ab') ?? '')

  return {
    branch: header('head') ?? '',
    hasUpstream: header('upstream') !== undefined,
    ahead: Number(ab?.[1] ?? 0),
    changed: lines.filter(line => /^[12u] /.test(line)).length,
    untracked: lines.filter(line => line.startsWith('? ')).length,
  }
}

/**
 * Reads `git diff --shortstat`.
 *
 * @example
 * parseShortstat(' 4 files changed, 121 insertions(+), 21 deletions(-)')
 * // { files: 4, added: 121, removed: 21 }
 */
export function parseShortstat(text: string): Omit<Scope, 'kind'> {
  const count = (pattern: RegExp) => Number(pattern.exec(text)?.[1] ?? 0)

  return {
    files: count(/(\d+) files? changed/),
    added: count(/(\d+) insertions?/),
    removed: count(/(\d+) deletions?/),
  }
}

/**
 * Reads `gh pr view --json number,url,state,statusCheckRollup`.
 */
export function parseGithubPr(json: string): Request {
  const pr = JSON.parse(json) as {
    number: number
    url: string
    state: string
    statusCheckRollup?: { conclusion?: string; state?: string }[]
  }
  // A check run still going has an empty conclusion; a status context says PENDING.
  const results = (pr.statusCheckRollup ?? []).map(check => check.conclusion || check.state || 'PENDING')
  const passed = results.filter(result => PASSED.has(result)).length
  const failed = results.filter(result => FAILED.has(result)).length
  const ci: Ci = results.length === 0 ? 'none' : failed > 0 ? 'failed' : passed < results.length ? 'running' : 'passed'

  return {
    ref: `#${pr.number}`,
    url: pr.url,
    state: pr.state.toLowerCase(),
    ci,
    checks: results.length === 0 ? '' : failed > 0 ? `${failed} failed` : `${passed}/${results.length} checks`,
  }
}

/**
 * Reads `glab mr view --output json`.
 */
export function parseGitlabMr(json: string): Request {
  const mr = JSON.parse(json) as { iid: number; web_url: string; state: string; head_pipeline?: { status?: string } | null }
  const status = mr.head_pipeline?.status
  const ci: Ci =
    status === undefined
      ? 'none'
      : status === 'success'
        ? 'passed'
        : status === 'failed' || status === 'canceled'
          ? 'failed'
          : 'running'

  return {
    ref: `!${mr.iid}`,
    url: mr.web_url,
    state: mr.state === 'opened' ? 'open' : mr.state,
    ci,
    checks: status === undefined ? '' : `pipeline ${status}`,
  }
}

const unquote = (word: string) => word.replace(/^(['"])(.*)\1$/, '$2')

function gitCall(words: string[]): GitCall | undefined {
  // Skips `VAR=value` prefixes, so `GIT_TRACE=1 git push` still counts.
  const start = words.findIndex(word => !/^\w+=/.test(word))
  if (start === -1 || !/(^|\/)git$/.test(words[start] ?? '')) {
    return undefined
  }

  const rest = words.slice(start + 1)
  let dir: string | undefined
  while (rest[0]?.startsWith('-')) {
    const flag = rest.shift()
    if (flag === '-C') {
      dir = rest.shift()
    } else if (flag === '-c') {
      rest.shift()
    }
  }

  const [sub, ...args] = rest

  return sub ? { sub, args, dir } : undefined
}

/**
 * Finds every git call in a shell line, split at `&&`, `||`, `;`, `|`, and new lines.
 *
 * shortcut: splits on those marks inside quotes too, so a commit message naming
 * `git push` reads as a push and is held. Use a shell parser if that bites.
 *
 * @example
 * gitCalls('cd ../app && git -c x=y push origin HEAD')
 * // [{ sub: 'push', args: ['origin', 'HEAD'], dir: '../app' }]
 */
export function gitCalls(line: string): GitCall[] {
  const calls: GitCall[] = []
  let cd: string | undefined

  for (const part of line.split(/&&|\|\||;|\||\n/)) {
    const words = part.trim().split(/\s+/).filter(Boolean).map(unquote)
    if (words[0] === 'cd') {
      cd = words[1]
    }

    const call = gitCall(words)
    if (call) {
      calls.push({ ...call, dir: call.dir ?? cd })
    }
  }

  return calls
}

/**
 * The branches a `git push` writes: each refspec's destination, or the current branch when it
 * names none. `*` stands for `--all` and `--mirror`.
 *
 * shortcut: options that take a value (`-o ci.skip`) shift the remote and refspec words. Read
 * them from git's own option list if one misfires.
 *
 * @example
 * pushTargets(['-u', 'origin', 'HEAD:refs/heads/feature/x'], 'feature/x') // ['feature/x']
 * pushTargets([], 'main') // ['main']
 */
export function pushTargets(args: string[], current: string): string[] {
  if (args.some(arg => ['--all', '--mirror', '--branches'].includes(arg))) {
    return ['*']
  }

  const refspecs = args.filter(arg => !arg.startsWith('-')).slice(1)
  if (refspecs.length === 0) {
    return [current]
  }

  return refspecs.map(spec => {
    const target = spec.replace(/^\+/, '').split(':').pop() ?? ''
    const name = target === '' || target === 'HEAD' ? current : target

    return name.replace(/^refs\/heads\//, '')
  })
}

/**
 * Whether a shell line creates (`create`) or changes (`write`) a GitHub, GitLab, or Jira issue,
 * through `gh`, `glab`, `acli`, `jira`, or a write to Jira's REST API.
 *
 * @example
 * trackerWrite('gh issue create --title "x"') // 'create'
 * trackerWrite('glab issue note 12 -m "x"') // 'write'
 * trackerWrite('acli jira workitem create --summary "x"') // 'create'
 */
export function trackerWrite(line: string): 'create' | 'write' | undefined {
  const cli =
    /\b(?:gh|glab)\s+issue\s+(create|new|comment|note|edit|update|close|reopen|delete|transfer)\b/.exec(line) ??
    /\bacli\s+jira\s+workitem\s+(create|edit|transition|assign|comment|delete|link|clone)/.exec(line) ??
    /\bjira\s+issue\s+(create|edit|move|assign|comment|delete|link|clone)\b/.exec(line)
  if (cli) {
    return cli[1] === 'create' || cli[1] === 'new' ? 'create' : 'write'
  }

  // shortcut: any write to Jira's issue API counts as a create, so a comment through curl takes a yes of its own.
  const isJiraApi = /\/rest\/api\/(?:2|3|latest)\/issue/.test(line)
  const isWrite = /\b(POST|PUT|DELETE)\b|\s(?:-d|--data\S*|--post-\S+|--json|-F|--form)\b/.test(line)

  return isJiraApi && isWrite ? 'create' : undefined
}
