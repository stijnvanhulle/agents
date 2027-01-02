/**
 * A git call found in a shell line: its subcommand, the words after it, and the folder it runs in
 * when `-C` or an earlier `cd` names one.
 */
export type GitCall = { sub: string; args: Array<string>; dir?: string }

/**
 * A write found in a shell line: a new issue, a change to one (a comment, edit, or close), a
 * delete or transfer, which the guard always holds, or the merge of a pull request or merge
 * request.
 */
export type TrackerWrite = 'create' | 'write' | 'destroy' | 'merge'

/**
 * The writes in a shell line, and whether a loop or `xargs` could run them more than once.
 * `threads` holds the REST path of each GitHub number the line comments on, since an issue and a
 * pull request share that path and only a lookup tells them apart.
 */
export type TrackerWrites = { writes: Array<TrackerWrite>; threads: Array<string>; isLooped: boolean }

type PushTargetsOptions = { args: Array<string>; current: string }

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
const ISSUE_WRITES = new Set(['edit', 'update', 'close', 'reopen', 'lock', 'unlock', 'pin', 'unpin', 'move', 'assign', 'transition', 'link', 'start'])
// The subcommands that comment, which `glab`, `acli`, `jira`, and `linear` split into `add`, `list`, and more.
const COMMENT_SUBS = new Set(['comment', 'note'])
// The `gh pr` and `glab mr` subcommands that merge a request.
const REQUEST_MERGES = new Set(['merge', 'accept'])
// The endpoint of a `gh api` or `glab api` call, so a link in a comment's text is not read as one.
const API_PATH = /^(?:https?:\/\/[^/\s]+\/(?:api\/v\d+\/)?)?\/?(?:repos|projects)\//
// The comments on a GitHub issue or pull request, with the owner, repo, and number spelled out.
const THREAD_PATH = /^(?:https:\/\/api\.github\.com)?\/?(repos\/[\w.-]+\/[\w.-]+\/issues\/\d+)\/comments\/?$/
// The merge of a pull request or merge request.
const REQUEST_MERGE_PATH = /\/(?:pulls|merge_requests)\/\S+\/(?:merge|auto_merge)\b/
// GitLab's push options that merge a request once its pipeline passes.
const PUSH_MERGES = /^(?:-o|--push-option=)?merge_request\.(?:auto_merge|merge_when_pipeline_succeeds)\b/
// What makes a `curl`, `wget`, or `http` call a write.
const HTTP_WRITE = /(?:\b|-X)(?:POST|PUT|PATCH)\b|\s(?:-d|--data\S*|--post-\S+|--json|-F|--form)(?:\s|=)/
// The GraphQL mutations of GitHub, GitLab, and Linear that write. The first match names the call.
const MUTATIONS: Array<[TrackerWrite, RegExp]> = [
  ['destroy', /\b(?:deleteIssue|deleteIssueComment|transferIssue|issueDelete|commentDelete)\b/],
  ['merge', /\b(?:mergePullRequest|enablePullRequestAutoMerge|enqueuePullRequest|mergeRequestAccept)\b/],
  ['create', /\b(?:createIssue|issueCreate|issueBatchCreate)\b/],
  ['write', /\b(?:addComment|updateIssue|updateIssueComment|closeIssue|reopenIssue)\b/],
  ['write', /\b(?:issueUpdate|issueBatchUpdate|issueArchive|issueUnarchive|issueAddLabel|issueRemoveLabel|commentCreate|commentUpdate)\b/],
]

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

// The subcommand and the words after it, past flags such as `-R owner/repo`.
function subcommandsAfter({ words, at }: { words: Array<string>; at: number }): Array<string> {
  const rest = words.slice(at)
  const index = rest.findIndex((word, position) => !word.startsWith('-') && !['-R', '--repo'].includes(rest[position - 1] ?? ''))

  return index === -1 ? [] : rest.slice(index)
}

function commentKind(next: string): TrackerWrite | undefined {
  if (next === 'list') {
    return undefined
  }

  return next === 'delete' ? 'destroy' : 'write'
}

function issueKind([sub = '', next = '']: Array<string>): TrackerWrite | undefined {
  if (COMMENT_SUBS.has(sub)) {
    return commentKind(next)
  }
  if (Object.hasOwn(ISSUE_KINDS, sub)) {
    return ISSUE_KINDS[sub as keyof typeof ISSUE_KINDS]
  }

  return ISSUE_WRITES.has(sub) ? 'write' : undefined
}

// A `gh pr` or `glab mr` call. Only a merge needs a yes: opening, editing, commenting, and reviewing run.
function requestKind([sub = '', ...rest]: Array<string>): TrackerWrite | undefined {
  return REQUEST_MERGES.has(sub) && !rest.includes('--disable-auto') ? 'merge' : undefined
}

function graphqlKind(text: string): TrackerWrite | undefined {
  return MUTATIONS.find(([, mutation]) => mutation.test(text))?.[0]
}

// The method of a `gh api` or `glab api` call, which turns into a POST once it carries fields.
function apiMethod(text: string): string {
  const method = /(?:^|\s)(?:-X[\s=]*|--method[\s=]+)(\w+)/.exec(text)?.[1]
  const hasFields = /(?:^|\s)(?:-f|-F|--field|--raw-field|--input)(?:\s|=)/.test(text)

  return method?.toUpperCase() ?? (hasFields ? 'POST' : 'GET')
}

function apiKind(words: Array<string>): TrackerWrite | undefined {
  const text = words.join(' ')
  const method = apiMethod(text)
  if (method === 'GET') {
    return undefined
  }

  const endpoint = words.find(word => API_PATH.test(word))
  if (endpoint === undefined && /\bgraphql\b/.test(text)) {
    return graphqlKind(text)
  }

  const path = endpoint ?? text
  if (REQUEST_MERGE_PATH.test(path)) {
    return method === 'DELETE' ? undefined : 'merge'
  }
  if (!/\/issues\b/.test(path)) {
    return undefined
  }
  if (method === 'DELETE') {
    return 'destroy'
  }

  return /\/issues\/?(?:\s|$)/.test(path) ? 'create' : 'write'
}

// The thread a `gh api` call posts a comment to, such as `repos/o/r/issues/12`.
function commentThread(words: Array<string>): string | undefined {
  if (words[0] !== 'gh' || words[1] !== 'api' || words.includes('--hostname') || apiMethod(words.join(' ')) !== 'POST') {
    return undefined
  }

  const path = words.find(word => API_PATH.test(word)) ?? ''

  return THREAD_PATH.exec(path)?.[1]
}

function httpKind(words: Array<string>): TrackerWrite | undefined {
  const text = words.join(' ')
  const isDelete = /(?:\b|-X)DELETE\b/.test(text)
  if (!isDelete && !HTTP_WRITE.test(text)) {
    return undefined
  }
  if (/\bapi\.(?:github\.com|linear\.app)\/graphql\b/.test(text)) {
    return graphqlKind(text)
  }
  if (!/\/rest\/api\/(?:2|3|latest)\/issue/.test(text)) {
    return !isDelete && REQUEST_MERGE_PATH.test(text) ? 'merge' : undefined
  }

  // shortcut: any other write to Jira's issue API counts as a create, so a comment through curl takes a yes of its own.
  return isDelete ? 'destroy' : 'create'
}

function commandKind(words: Array<string>): TrackerWrite | undefined {
  const [tool, area] = words
  const isHost = tool === 'gh' || tool === 'glab'
  if (isHost && area === 'issue') {
    return issueKind(subcommandsAfter({ words, at: 2 }))
  }
  if ((tool === 'gh' && area === 'pr') || (tool === 'glab' && area === 'mr')) {
    return requestKind(subcommandsAfter({ words, at: 2 }))
  }
  if (isHost && area === 'api') {
    return apiKind(words)
  }
  if (gitCall(words)?.sub === 'push') {
    return words.some(word => PUSH_MERGES.test(word)) ? 'merge' : undefined
  }
  if (tool === 'acli' && area === 'jira' && words[2] === 'workitem') {
    return issueKind(words.slice(3))
  }
  if ((tool === 'jira' && (area === 'issue' || area === 'epic')) || (tool === 'linear' && area === 'issue')) {
    return issueKind(words.slice(2))
  }
  if (tool === 'linear' && area === 'api') {
    return graphqlKind(words.join(' '))
  }

  return tool === 'curl' || tool === 'wget' || tool === 'http' ? httpKind(words) : undefined
}

/**
 * Every GitHub, GitLab, Jira, or Linear issue write in a shell line, and every merge of a pull
 * request or merge request, read per command by its first word: `gh` and `glab` issue, pr, mr, and
 * api calls, `acli`, `jira`, `linear`, writes to a REST or GraphQL API, and a `git push` with
 * GitLab's `merge_request.auto_merge` option. Opening, commenting on, or reviewing a request is no
 * such write, and neither is a commit message that names `gh issue create`.
 *
 * @example
 * trackerWrites('gh issue create -t a && gh issue create -t b') // { writes: ['create', 'create'], threads: [], isLooped: false }
 * trackerWrites('gh pr comment 12 -b x && gh pr merge 12') // { writes: ['merge'], threads: [], isLooped: false }
 * trackerWrites('gh api repos/o/r/issues/12/comments -f body=x') // { writes: [], threads: ['repos/o/r/issues/12'], isLooped: false }
 */
export function trackerWrites(line: string): TrackerWrites {
  const commands = commandsOf(line)
  const threads = commands.flatMap(words => commentThread(words) ?? [])
  const writes = commands.flatMap(words => (commentThread(words) === undefined ? (commandKind(words) ?? []) : []))

  const isLooped = /(?:^|[;&|(\n])\s*(?:for|while|until)\s[\s\S]*?[;\n]\s*do\b|\|\s*xargs\b/.test(line)

  return { writes, threads, isLooped }
}
