import type { Ci, Request, Scope } from './types'

/**
 * A git call found in a shell line: its subcommand, the words after it, and the folder it runs in
 * when `-C` or an earlier `cd` names one.
 */
export type GitCall = { sub: string; args: Array<string>; dir?: string }

/**
 * What `git status --porcelain=v2 --branch` says about the branch and the tree.
 * `upstreamAhead` is null without an upstream, or when the upstream is gone.
 */
export type Status = { branch: string; upstreamAhead: number | null; changed: number; untracked: number }

/**
 * An issue write found in a shell line: a new issue, a change to one (a comment, edit, or
 * close), or a delete or transfer, which the guard always holds.
 */
export type TrackerWrite = 'create' | 'write' | 'destroy'

/**
 * The issue writes in a shell line, and whether a loop or `xargs` could run them more than once.
 */
export type TrackerWrites = { writes: Array<TrackerWrite>; isLooped: boolean }

type GithubPr = { number: number; url: string; state: string; statusCheckRollup?: Array<{ conclusion?: string; state?: string }> }

type GitlabMr = { iid: number; web_url: string; state: string; head_pipeline?: { status?: string } | null }

type PushTargetsOptions = { args: Array<string>; current: string }

const PASSED = new Set(['SUCCESS', 'NEUTRAL', 'SKIPPED', 'STALE'])
const FAILED = new Set(['FAILURE', 'ERROR', 'CANCELLED', 'TIMED_OUT', 'ACTION_REQUIRED', 'STARTUP_FAILURE'])

// GitLab pipeline statuses. One missing from the list reads as `none`, so the band stops polling it.
const GITLAB_CI = {
  success: 'passed',
  skipped: 'passed',
  failed: 'failed',
  canceled: 'failed',
  created: 'running',
  pending: 'running',
  preparing: 'running',
  running: 'running',
  canceling: 'running',
  waiting_for_resource: 'running',
  manual: 'none',
  scheduled: 'none',
} as const satisfies Record<string, Ci>

// Words that run the next word as a command, so `env git push` and `do git push` still count.
const PREFIXES = new Set(['do', 'then', 'else', 'env', 'command', 'exec', 'time', 'sudo', 'nohup', '!'])
// xargs options that take the next word as their value.
const XARGS_VALUE_OPTIONS = new Set(['-I', '-n', '-L', '-P', '-d', '-s', '-E', '-a'])
// Git's global options that take a value in the next word.
const GIT_VALUE_OPTIONS = new Set(['-c', '--git-dir', '--work-tree', '--namespace', '--exec-path'])
// `git push` options that take a value in the next word.
const PUSH_VALUE_OPTIONS = new Set(['-o', '--push-option', '--repo', '--receive-pack', '--exec'])
const ALL_BRANCHES = new Set(['--all', '--mirror', '--branches'])
// A redirect such as `2>&1`, `>/dev/null`, or `<<EOF`, which the shell takes before the command runs.
const REDIRECT = /^(?:\d+|&)?[<>]/
// A redirect whose target is the next word, such as the `>` in `> out.log`.
const BARE_REDIRECT = /^(?:\d+|&)?[<>]+&?$/

const ISSUE_KINDS = {
  create: 'create',
  new: 'create',
  clone: 'create',
  delete: 'destroy',
  transfer: 'destroy',
} as const satisfies Record<string, TrackerWrite>
const ISSUE_WRITES = new Set(['comment', 'note', 'edit', 'update', 'close', 'reopen', 'lock', 'unlock', 'pin', 'unpin', 'move', 'assign', 'transition', 'link'])

/**
 * Reads `git status --porcelain=v2 --branch`. A detached HEAD reads as an empty branch.
 *
 * @example
 * parseStatus('# branch.head main\n# branch.upstream origin/main\n# branch.ab +2 -0\n? new.ts\n')
 * // { branch: 'main', upstreamAhead: 2, changed: 0, untracked: 1 }
 */
export function parseStatus(text: string): Status {
  const lines = text.split('\n')
  const header = (key: string) => lines.find(line => line.startsWith(`# branch.${key} `))?.slice(`# branch.${key} `.length)
  const head = header('head') ?? ''
  const ab = /^\+(\d+) -\d+$/.exec(header('ab') ?? '')

  return {
    branch: head === '(detached)' ? '' : head,
    upstreamAhead: ab ? Number(ab[1]) : null,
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
export function parseShortstat(text: string): Scope {
  const count = (pattern: RegExp) => Number(pattern.exec(text)?.[1] ?? 0)

  return {
    files: count(/(\d+) files? changed/),
    added: count(/(\d+) insertions?/),
    removed: count(/(\d+) deletions?/),
  }
}

function githubCi({ passed, failed, total }: { passed: number; failed: number; total: number }): Ci {
  if (total === 0) {
    return 'none'
  }
  if (failed > 0) {
    return 'failed'
  }

  return passed < total ? 'running' : 'passed'
}

function githubChecks({ passed, failed, total }: { passed: number; failed: number; total: number }): string {
  if (total === 0) {
    return ''
  }

  return failed > 0 ? `${failed} failed` : `${passed}/${total} checks`
}

/**
 * Reads `gh pr view --json number,url,state,statusCheckRollup`.
 */
export function parseGithubPr(json: string): Request {
  const pr = JSON.parse(json) as GithubPr
  // A running check run has an empty conclusion, and a pending status context says PENDING.
  const results = (pr.statusCheckRollup ?? []).map(check => check.conclusion || check.state || 'PENDING')
  const counts = {
    passed: results.filter(result => PASSED.has(result)).length,
    failed: results.filter(result => FAILED.has(result)).length,
    total: results.length,
  }

  return {
    ref: `#${pr.number}`,
    url: pr.url,
    state: pr.state.toLowerCase(),
    ci: githubCi(counts),
    checks: githubChecks(counts),
  }
}

/**
 * Reads `glab mr view --output json`.
 */
export function parseGitlabMr(json: string): Request {
  const mr = JSON.parse(json) as GitlabMr
  const status = mr.head_pipeline?.status

  return {
    ref: `!${mr.iid}`,
    url: mr.web_url,
    state: mr.state === 'opened' ? 'open' : mr.state,
    ci: status === undefined ? 'none' : (GITLAB_CI[status as keyof typeof GITLAB_CI] ?? 'none'),
    checks: status === undefined ? '' : `pipeline ${status}`,
  }
}

function unquote(word: string): string {
  return word.replace(/^(['"])(.*)\1$/, '$2')
}

// The words left once the shell takes its redirects and their targets. A quoted `'>'` stays.
function withoutRedirects(words: Array<string>): Array<string> {
  return words.filter((word, index) => !REDIRECT.test(word) && !BARE_REDIRECT.test(words[index - 1] ?? ''))
}

/**
 * Splits a shell line into the words of each command: at `&&`, `||`, `;`, `|`, and new lines,
 * with `\` line breaks joined, the script of `sh -c` or `bash -c` read as commands of its own,
 * and redirects, grouping marks, and prefixes such as `2>&1`, `(`, `do`, and `env` dropped.
 *
 * shortcut: splits on those marks inside quotes too, so a commit message holding `; git push`
 * reads as a push. Use a shell parser if that bites.
 */
function commandsOf(line: string): Array<Array<string>> {
  const flat = line.replace(/\\\n/g, ' ').replace(/\b(?:ba|z|da)?sh\s+-c\s+(['"])([\s\S]*?)\1/g, '; $2 ;')

  return flat.split(/&&|\|\||[;|\n]/).map(part => {
    const words = withoutRedirects(part.trim().split(/\s+/))
      .map(word => unquote(word.replace(/^[({]+|[)}]+$/g, '')))
      .filter(Boolean)
    const start = words.findIndex(word => !PREFIXES.has(word) && !/^\w+=/.test(word))
    const command = start === -1 ? [] : words.slice(start)

    return command[0] === 'xargs' ? afterXargs(command) : command
  })
}

// The command xargs runs, after its own options.
function afterXargs(words: Array<string>): Array<string> {
  const rest = words.slice(1)
  const start = rest.findIndex((word, index) => !word.startsWith('-') && !XARGS_VALUE_OPTIONS.has(rest[index - 1] ?? ''))

  return start === -1 ? [] : rest.slice(start)
}

function gitCall(words: Array<string>): GitCall | undefined {
  if (!/(^|\/)git$/.test(words[0] ?? '')) {
    return undefined
  }

  const rest = words.slice(1)
  let dir: string | undefined
  while (rest[0]?.startsWith('-')) {
    const flag = rest.shift() ?? ''
    if (flag === '-C') {
      dir = rest.shift()
    }
    if (GIT_VALUE_OPTIONS.has(flag)) {
      rest.shift()
    }
  }

  const [sub, ...args] = rest

  return sub ? { sub, args, dir } : undefined
}

function joinDir({ base, dir }: { base: string | undefined; dir: string }): string {
  if (base === undefined || dir.startsWith('/') || dir.startsWith('~')) {
    return dir
  }

  return `${base}/${dir}`
}

/**
 * Finds every git call in a shell line, through `cd`, `-C`, `sh -c`, subshells, loops, and
 * `env` or `sudo` prefixes.
 *
 * @example
 * gitCalls('cd ../app && git -c x=y push origin HEAD')
 * // [{ sub: 'push', args: ['origin', 'HEAD'], dir: '../app' }]
 */
export function gitCalls(line: string): Array<GitCall> {
  const calls: Array<GitCall> = []
  let cd: string | undefined

  for (const words of commandsOf(line)) {
    if (words[0] === 'cd' && words[1] !== undefined) {
      cd = joinDir({ base: cd, dir: words[1] })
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
 * names none. `*` stands for `--all`, `--mirror`, and `--branches`. A tags-only push writes no
 * branch.
 *
 * @example
 * pushTargets({ args: ['-u', 'origin', 'HEAD:refs/heads/feature/x'], current: 'feature/x' }) // ['feature/x']
 * pushTargets({ args: ['-o', 'ci.skip', 'origin'], current: 'main' }) // ['main']
 */
export function pushTargets({ args, current }: PushTargetsOptions): Array<string> {
  if (args.some(arg => ALL_BRANCHES.has(arg))) {
    return ['*']
  }

  const words = args.filter((arg, index) => !arg.startsWith('-') && !PUSH_VALUE_OPTIONS.has(args[index - 1] ?? ''))
  const refspecs = words.slice(1)
  if (refspecs.length === 0) {
    return args.includes('--tags') ? [] : [current]
  }

  return refspecs.map(spec => {
    const target = spec.replace(/^\+/, '').split(':').pop() ?? ''
    const name = target === '' || target === 'HEAD' || target === '@' ? current : target

    return name.replace(/^refs\/heads\//, '')
  })
}

function subcommandAfter({ words, at }: { words: Array<string>; at: number }): string {
  const rest = words.slice(at)
  const index = rest.findIndex((word, position) => !word.startsWith('-') && !['-R', '--repo'].includes(rest[position - 1] ?? ''))

  return rest[index] ?? ''
}

function issueKind(sub: string): TrackerWrite | undefined {
  if (Object.hasOwn(ISSUE_KINDS, sub)) {
    return ISSUE_KINDS[sub as keyof typeof ISSUE_KINDS]
  }

  return ISSUE_WRITES.has(sub) ? 'write' : undefined
}

function apiKind(words: Array<string>): TrackerWrite | undefined {
  const text = words.join(' ')
  const method = /(?:-X|--method)\s+(\w+)/.exec(text)?.[1]?.toUpperCase()
  const hasFields = /(?:^|\s)(?:-f|-F|--field|--raw-field|--input)(?:\s|=)/.test(text)
  const isWrite = method === undefined ? hasFields : method !== 'GET'
  if (!isWrite) {
    return undefined
  }
  if (/\bgraphql\b/.test(text)) {
    if (/\bdeleteIssue\b|\btransferIssue\b/.test(text)) {
      return 'destroy'
    }
    if (/\bcreateIssue\b/.test(text)) {
      return 'create'
    }

    return /\b(?:addComment|updateIssue|closeIssue|reopenIssue)\b/.test(text) ? 'write' : undefined
  }
  if (!/\/issues\b/.test(text)) {
    return undefined
  }
  if (method === 'DELETE') {
    return 'destroy'
  }

  return /\/issues\/?(?:\s|$)/.test(text) ? 'create' : 'write'
}

function commandKind(words: Array<string>): TrackerWrite | undefined {
  const [tool, area] = words
  if ((tool === 'gh' || tool === 'glab') && area === 'issue') {
    return issueKind(subcommandAfter({ words, at: 2 }))
  }
  if ((tool === 'gh' || tool === 'glab') && area === 'api') {
    return apiKind(words)
  }
  if (tool === 'acli' && area === 'jira' && words[2] === 'workitem') {
    return issueKind(words[3] ?? '')
  }
  if (tool === 'jira' && (area === 'issue' || area === 'epic')) {
    return issueKind(words[2] ?? '')
  }
  if (tool === 'curl' || tool === 'wget' || tool === 'http') {
    const text = words.join(' ')
    if (!/\/rest\/api\/(?:2|3|latest)\/issue/.test(text)) {
      return undefined
    }
    if (/\bDELETE\b/.test(text)) {
      return 'destroy'
    }

    // shortcut: any other write to Jira's issue API counts as a create, so a comment through curl takes a yes of its own.
    return /\b(POST|PUT)\b|\s(?:-d|--data\S*|--post-\S+|--json|-F|--form)(?:\s|=)/.test(text) ? 'create' : undefined
  }

  return undefined
}

/**
 * Every GitHub, GitLab, or Jira issue write in a shell line, read per command by its first
 * word: `gh` and `glab` issue and api calls, `acli`, `jira`, and writes to Jira's REST API.
 * A commit message that names `gh issue create` is not a write.
 *
 * @example
 * trackerWrites('gh issue create -t a && gh issue create -t b') // { writes: ['create', 'create'], isLooped: false }
 * trackerWrites('git commit -m "hold gh issue create"') // { writes: [], isLooped: false }
 */
export function trackerWrites(line: string): TrackerWrites {
  const writes = commandsOf(line).flatMap(words => commandKind(words) ?? [])

  const hasLoop = /(?:^|[;&|(\n])\s*(?:for|while|until)\s[\s\S]*?[;\n]\s*do\b|\|\s*xargs\b/.test(line)

  return { writes, isLooped: writes.length > 0 && hasLoop }
}
