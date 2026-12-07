import { atom, read, update } from 'claude-code'
import type { EngineInterface, PromptSubmitInput, Register } from 'claude-code'

import { gitCalls, parseGithubPr, parseGitlabMr, parseShortstat, parseStatus, pushTargets, trackerWrites } from './git'
import type { GitCall, TrackerWrite, TrackerWrites } from './git'
import type { Band, Ci, Decision, Draft, Git, Request } from './types'

type PickerResult = { answers?: Record<string, unknown>; response?: string; followUp?: boolean; afkTimeoutMs?: number }

type GitCheck = { calls: Array<GitCall>; cwd: string; home: string; pushBranch: string | null }

type McpWrite = { tool: string; operation: string; method: unknown }

// A hover hint: the group of controls it explains, and what it says.
type Hint = { scope: string; text: string }

const PANE = 'agents-draft'
const DECISIONS_PANE = 'agents-decisions'
const DRAFT_TOOL = 'mcp__agents__show_draft'
const EMPTY: Band = { git: null, request: null, draft: null, pushBranch: null, isExpanded: false, decisions: [], dir: null }
const band = atom({ plugin: 'agents', key: 'band' } as const, EMPTY)

// Jira, GitHub, and GitLab tools that write an issue or a comment on one.
const TRACKER_TOOL =
  /^mcp__.+__(createJiraIssue|editJiraIssue|addCommentToJiraIssue|addOrEditJiraIssueComment|transitionJiraIssue|issue_write|create_issue|update_issue|add_issue_comment|create_issue_note)$/
// The Atlassian connector's generic write tools, which run any operation by name.
const EXECUTE_TOOL = /^mcp__.+__(executeWrite|executeDestructive)$/
// GitHub and GitLab tools that write commits to a remote branch without git.
const PUSH_TOOL = /^mcp__.+__(push_files|create_or_update_file|delete_file)$/
// shortcut: 400 changed lines marks a large diff. Make it an option if that misfires.
const LARGE = 400
// Commands that write a commit on the current branch.
const COMMITTING = new Set(['commit', 'merge', 'cherry-pick', 'revert', 'am'])
const BRANCH_FLAGS = new Set(['-c', '-C', '-b', '-B', '--create', '--force-create'])
// `git worktree add` options that take the next word as their value.
const WORKTREE_VALUE_OPTIONS = new Set(['-b', '-B', '--reason'])
// Words before "push" that make a message a no.
const NOT_PUSH = /\b(?:don't|do not|never|no|not|wait)\b[^.?!]{0,20}\bpush/i

const CI_COLOR = { passed: 'success', failed: 'error', running: 'warning', none: undefined } as const satisfies Record<Ci, string | undefined>

// What each band button does, shown while the pointer is over it.
const HINTS = {
  decisions: 'Questions you skipped. Tap to answer or drop them',
  deslop: 'Find over-engineering and AI tells in the changes',
  humanizer: 'Find AI writing tells in the changed text',
  gate: 'Review the uncommitted changes or the branch',
  'open-pr': 'Get the branch ready and open its pull request',
  draft: 'Show the issue draft',
} as const

// Line icons beside the Push button. Surfaces draw an Svg as an image, so the strokes carry a fixed color that reads on light and dark.
const LOCK_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#8b93a1" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
const FILE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#8b93a1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>'
const UNLOCK_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#3fa66b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.8"/></svg>'

const CREATE_HELD = 'agents: issue create held. Show the draft and ask with the `ask` skill first. Each `Create it` answer opens one create.'
const WRITE_HELD = 'agents: issue change held. Ask with the `ask` skill first. Each `Post it` answer opens one comment or edit.'
const DESTROY_HELD = 'agents: issue deletes and transfers are always held. Ask the person to do it themselves.'
const LOOP_HELD = 'agents: issue writes inside a loop or xargs are held. Run one write per command.'
const OPERATION_HELD = 'agents: an Atlassian write without an operation name is held.'
const PUSH_HELD =
  'agents: push held. Ask with the `ask` skill and name the branch. An answer that starts with "Push", the Push button, or the person typing "push it" opens it for that branch in this turn.'
const PUSH_MAIN_HELD = 'agents: pushes to the default branch, main, or master are blocked, even with a yes. Push a feature branch.'

// Issue yeses and the writes they allowed in this turn. A reload sets them to zero, so it can only hold more writes, never fewer.
const turn = { createYeses: 0, creates: 0, postYeses: 0, posts: 0 }

function isProtectedBranch({ branch, base }: { branch: string; base: string }): boolean {
  return branch === base || branch === 'main' || branch === 'master'
}

// A prompt the person typed, here or from a phone. A plugin's prompt never counts, so no button or mod speaks for them.
function isPerson(e: PromptSubmitInput): boolean {
  return e.isMeta !== true && (e.origin.kind === 'composer' || e.origin.kind === 'bridge')
}

// shortcut: a regex reading of an instruction such as "push it", "ok, push", or "commit and push". A question or "don't push" is no yes. The picker is the main road.
function isPushYes(text: string): boolean {
  const plain = text.replace(/[‘’]/g, "'").trim()
  const first = plain.split(/(?<=[.!?])\s/)[0] ?? ''
  const isInstruction = /^(?:(?:ok|okay|yes|yep|sure|go ahead|please)[,.!]?\s+)*(?:(?:commit|stage)\s+and\s+)?push\b/i.test(first)

  return isInstruction && !first.endsWith('?') && !NOT_PUSH.test(plain)
}

// The branch a yes names: a code span, or a word with a slash such as feature/x.
function branchIn(text: string): string | undefined {
  return /`([^`\s]+)`/.exec(text)?.[1] ?? /(?:^|\s)([A-Za-z][\w.-]*\/[\w./-]*[\w-])/.exec(text)?.[1]
}

function pickerResultOf(ran: unknown): PickerResult | undefined {
  return (ran as { result?: PickerResult }).result
}

// The picker's answers as question and label pairs, multi-select ones split at commas. A picker that resolved while the person was away answers nothing.
function answersOf(result: PickerResult | undefined): Array<[string, string]> {
  if (result === undefined || result.afkTimeoutMs !== undefined) {
    return []
  }

  return Object.entries(result.answers ?? {}).flatMap(([question, answer]) =>
    typeof answer === 'string' ? answer.split(/,\s*/).map((label): [string, string] => [question, label]) : [],
  )
}

// The questions a picker left unanswered. A typed reply or a request for another round answers them all, and a picker that resolved while the person was away answers none.
function skippedOf({ questions, result }: { questions: Array<Decision>; result: PickerResult | undefined }): Array<Decision> {
  if (result === undefined || Boolean(result.response) || result.followUp === true) {
    return []
  }

  const answers = result.afkTimeoutMs === undefined ? (result.answers ?? {}) : {}

  return questions
    .filter(({ question }) => typeof answers[question] !== 'string' || answers[question] === '')
    .map(({ question, header, options }) => ({
      question,
      header: header ?? '',
      options: (options ?? []).map(({ label, description }) => (description ? { label, description } : { label })),
    }))
}

function resetTurn(): void {
  Object.assign(turn, { createYeses: 0, creates: 0, postYeses: 0, posts: 0 })
}

// Why a line's issue writes are held: each `Create it` opens one create and each `Post it` one comment or edit.
function heldWrites({ writes, isLooped }: TrackerWrites): string | undefined {
  if (writes.includes('destroy')) {
    return DESTROY_HELD
  }
  if (isLooped) {
    return LOOP_HELD
  }

  const creates = writes.filter(write => write === 'create').length
  const posts = writes.filter(write => write === 'write').length
  if (turn.creates + creates > turn.createYeses) {
    return CREATE_HELD
  }

  return turn.posts + posts > turn.postYeses ? WRITE_HELD : undefined
}

async function afterWrites($: EngineInterface, writes: Array<TrackerWrite>) {
  const creates = writes.filter(write => write === 'create').length
  turn.creates += creates
  turn.posts += writes.filter(write => write === 'write').length

  if (creates > 0) {
    // The draft was created, so the pane has nothing left to show.
    await update($, band, b => ({ ...b, draft: null }))
    await $.ui.close({ id: PANE }).catch(() => undefined)
  }
}

function mcpWrite({ tool, operation, method }: McpWrite): TrackerWrite {
  if (/__executeDestructive$/.test(tool) || /^(?:delete|transfer)/i.test(operation)) {
    return 'destroy'
  }

  const isCreate =
    /^(?:create|clone)/i.test(operation) || /__(createJiraIssue|create_issue)$/.test(tool) || (tool.endsWith('__issue_write') && method === 'create')

  return isCreate ? 'create' : 'write'
}

async function run($: EngineInterface, argv: Array<string>, cwd: string) {
  const ran = await $.process.run(argv, { cwd, timeoutMs: 15_000 }).catch(() => undefined)

  return ran?.exitCode === 0 ? ran.stdout : undefined
}

// The branch checked out in a folder: '' on a detached HEAD, undefined when git can't read it.
async function currentBranch($: EngineInterface, cwd: string) {
  return (await run($, ['git', 'branch', '--show-current'], cwd))?.trim()
}

async function defaultBranch($: EngineInterface, cwd: string) {
  const head = await run($, ['git', 'symbolic-ref', '--short', 'refs/remotes/origin/HEAD'], cwd)

  return head?.trim().replace(/^origin\//, '') || 'main'
}

async function readGit($: EngineInterface, cwd: string): Promise<Git | null> {
  const text = await run($, ['git', 'status', '--porcelain=v2', '--branch'], cwd)
  if (text === undefined) {
    return null
  }

  const status = parseStatus(text)
  const base = await defaultBranch($, cwd)
  const ahead = Number((await run($, ['git', 'rev-list', '--count', `origin/${base}..HEAD`], cwd))?.trim() ?? 0)
  const isDirty = status.changed + status.untracked > 0
  const stat = parseShortstat((await run($, ['git', 'diff', '--shortstat', isDirty ? 'HEAD' : `origin/${base}...HEAD`], cwd)) ?? '')

  return {
    branch: status.branch,
    isProtected: isProtectedBranch({ branch: status.branch, base }),
    isDirty,
    hasUpstream: status.upstreamAhead !== null,
    ahead,
    unpushed: status.upstreamAhead ?? ahead,
    scope: { ...stat, files: stat.files + status.untracked },
  }
}

// shortcut: a remote with "gitlab" in its address goes to glab, the rest to gh. Self-hosted GitLab under another name shows no chip.
async function readRequest($: EngineInterface, cwd: string): Promise<Request | null> {
  const remote = (await run($, ['git', 'remote', 'get-url', 'origin'], cwd)) ?? ''
  if (/gitlab/i.test(remote)) {
    const json = await run($, ['glab', 'mr', 'view', '--output', 'json'], cwd)

    return json ? parseGitlabMr(json) : null
  }

  const json = await run($, ['gh', 'pr', 'view', '--json', 'number,url,state,statusCheckRollup'], cwd)

  return json ? parseGithubPr(json) : null
}

// The folder the band reads: where the agent last committed, pushed, or switched branches, or the session folder.
async function bandDir($: EngineInterface): Promise<string> {
  return (await read($, band)).dir ?? (await $.session.cwd())
}

async function refresh($: EngineInterface, withRequest: boolean) {
  const before = await read($, band)
  const cwd = before.dir ?? (await $.session.cwd())
  const git = await readGit($, cwd)
  // A followed folder that git can't read any more, such as a removed worktree, hands the band back to the session folder.
  if (git === null && before.dir) {
    await update($, band, b => ({ ...b, dir: null }))

    return refresh($, true)
  }

  const isNewBranch = git?.branch !== before.git?.branch
  const hasRequest = git !== null && !git.isProtected && git.branch !== ''

  if (!hasRequest) {
    await update($, band, b => ({ ...b, git, request: null }))

    return
  }

  const request = withRequest || isNewBranch ? await readRequest($, cwd) : before.request
  await update($, band, b => ({ ...b, git, request }))
}

// Re-reads git every minute, and the request too while its checks run.
async function tick($: EngineInterface) {
  const { request } = await read($, band)
  await refresh($, request?.ci === 'running')
}

function resolveDir({ dir, cwd, home }: { dir: string | undefined; cwd: string; home: string }): string {
  if (dir === undefined) {
    return cwd
  }
  if (dir.startsWith('/')) {
    return dir
  }

  return dir.startsWith('~') ? `${home}${dir.slice(1)}` : `${cwd}/${dir}`
}

// The branch a `git switch` or `git checkout -b` call moves to: a name, null when it can't be told, or undefined when the call moves nowhere.
function movedTo({ sub, args }: GitCall): string | null | undefined {
  if ((sub !== 'switch' && sub !== 'checkout') || args.includes('--')) {
    return undefined
  }

  const flag = args.findIndex(arg => BRANCH_FLAGS.has(arg))
  if (flag !== -1) {
    return args[flag + 1] ?? null
  }

  // `git switch x` moves to x. `git checkout x` may name a file, so its target can't be told.
  const name = args.find(arg => !arg.startsWith('-'))

  return sub === 'switch' && name !== undefined ? name : null
}

// The folder a `git worktree add` call creates, from the words after `add`.
function worktreePath(args: Array<string>): string | undefined {
  return args.find((arg, index) => !arg.startsWith('-') && !WORKTREE_VALUE_OPTIONS.has(args[index - 1] ?? ''))
}

// The folder a shell line leaves the agent working in: where its last commit, push, rebase, or branch switch ran, or the folder its last `git worktree add` created.
function workDirOf({ calls, cwd, home }: Omit<GitCheck, 'pushBranch'>): string | undefined {
  const dirs = calls.flatMap(call => {
    const dir = resolveDir({ dir: call.dir, cwd, home })
    if (call.sub === 'worktree' && call.args[0] === 'add') {
      const path = worktreePath(call.args.slice(1))

      return path === undefined ? [] : [resolveDir({ dir: path, cwd: dir, home })]
    }

    const isWork = COMMITTING.has(call.sub) || call.sub === 'push' || call.sub === 'rebase' || movedTo(call) !== undefined

    return isWork ? [dir] : []
  })

  return dirs.at(-1)
}

// Points the band at the folder the agent works in, or back at the session folder when it is that one.
async function follow($: EngineInterface, dir: string | undefined) {
  if (dir === undefined) {
    return
  }

  const cwd = await $.session.cwd()
  const next = dir === cwd ? null : dir
  if ((await read($, band)).dir === next) {
    return
  }

  await update($, band, b => ({ ...b, dir: next }))
  await refresh($, true)
}

// Why a shell line's commits or pushes are held, or undefined to let it run. A branch an earlier call in the line moves to counts for the calls after it.
async function gitDenial($: EngineInterface, { calls, cwd, home, pushBranch }: GitCheck): Promise<string | undefined> {
  const moved = new Map<string, string | null>()

  for (const call of calls) {
    const dir = resolveDir({ dir: call.dir, cwd, home })
    const target = movedTo(call)
    if (target !== undefined) {
      moved.set(dir, target)

      continue
    }

    const isCommitting = COMMITTING.has(call.sub) && !(call.sub === 'merge' && call.args.includes('--ff-only'))
    if (!isCommitting && call.sub !== 'push') {
      continue
    }

    const current = moved.has(dir) ? moved.get(dir) : await currentBranch($, dir)
    if (current === undefined || current === null) {
      return `agents: could not read the branch in ${dir}, so the ${call.sub} is held. Run it as its own command, from a folder without shell variables.`
    }

    const base = await defaultBranch($, dir)
    if (isCommitting && isProtectedBranch({ branch: current, base })) {
      $.ui.toast(`Commit blocked on ${current}. Branch first.`)

      return `agents: no commits on ${current}. Create a branch first with the \`branch\` skill.`
    }
    if (call.sub !== 'push') {
      continue
    }

    const targets = pushTargets({ args: call.args, current })
    if (targets.some(name => name === '*' || isProtectedBranch({ branch: name, base }))) {
      return PUSH_MAIN_HELD
    }
    if (targets.some(name => name !== pushBranch)) {
      return PUSH_HELD
    }
  }

  return undefined
}

function toDraft(input: Record<string, unknown>): Draft {
  const fields = typeof input.fields === 'object' && input.fields !== null ? (input.fields as Record<string, unknown>) : {}

  return {
    where: String(input.where ?? ''),
    title: String(input.title ?? ''),
    fields: Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, String(value)])),
    body: String(input.body ?? ''),
  }
}

function dotColor(git: Git | null): 'error' | 'warning' | 'success' {
  if (git?.isProtected) {
    return 'error'
  }

  return git?.isDirty ? 'warning' : 'success'
}

// Why the dot has its color: the default branch, uncommitted files, or a clean tree.
function dotReason(git: Git): string {
  if (git.isProtected) {
    return 'Default branch: commits are blocked'
  }
  if (!git.isDirty) {
    return 'Everything is committed'
  }

  return `${git.scope.files} ${git.scope.files === 1 ? 'file' : 'files'} not committed`
}

function waitingLabel(feature: Git | null): string {
  if (feature === null || feature.unpushed === 0) {
    return 'push'
  }

  return feature.hasUpstream ? `${feature.unpushed} to push` : 'not pushed'
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await update($, band, b => ({ ...b, pushBranch: null, dir: null }))
    await $.tool
      .register({
        name: 'show_draft',
        description:
          'Shows an issue draft in the Draft pane beside the chat, so the person can read all of it while the picker is open. Call it right before you ask to create. It creates nothing.',
        isReadOnly: true,
        // In the prompt's tool list, not behind ToolSearch, so the issue skill's ask step finds it without a skill change.
        isDeferred: false,
        inputSchema: {
          type: 'object',
          properties: {
            where: { type: 'string', description: 'Tracker and project, such as owner/repo or Jira WC.' },
            title: { type: 'string' },
            fields: {
              type: 'object',
              additionalProperties: { type: 'string' },
              description: 'Type, labels, priority, and other fields, by name.',
            },
            body: { type: 'string', description: 'The body as markdown.' },
          },
          required: ['where', 'title', 'body'],
        },
      })
      .catch(() => $.ui.status('agents band: the Draft tool did not register'))
    void refresh($, true).catch(() => undefined)
    $.clock.every(60_000, () => {
      void tick($).catch(() => undefined)
    })

    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    if (isPerson(e)) {
      resetTurn()
      const pushBranch = isPushYes(e.text) ? (branchIn(e.text) ?? (await currentBranch($, await bandDir($))) ?? null) : null
      await update($, band, b => ({ ...b, pushBranch }))
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    // A yes lasts one turn: the next turn, even one a notification or a schedule starts, asks again.
    if (e.agentId === undefined) {
      resetTurn()
      await update($, band, b => ({ ...b, pushBranch: null }))
      void refresh($, true).catch(() => undefined)
    }

    return next(e)
  })

  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    const ran = await next(e)
    const result = pickerResultOf(ran)
    const answers = answersOf(result)
    // Only the issue skill's own answers count, not "Create the branch".
    turn.createYeses += answers.filter(([, label]) => /^create it\b/i.test(label)).length
    turn.postYeses += answers.filter(([, label]) => /^post it\b/i.test(label)).length

    const push = answers.find(([, label]) => /^push\b/i.test(label))
    if (push) {
      const [question, label] = push
      const pushBranch = branchIn(`${label} ${question}`) ?? (await currentBranch($, await bandDir($))) ?? null
      await update($, band, b => ({ ...b, pushBranch }))
    }

    // A question asked again replaces its open decision: gone when answered, back when skipped again.
    const asked = new Set(e.questions.map(({ question }) => question))
    const skipped = skippedOf({ questions: e.questions, result })
    await update($, band, b => ({ ...b, decisions: [...(b.decisions ?? []).filter(({ question }) => !asked.has(question)), ...skipped] }))

    return ran
  }).catch(($, e, next) => next(e))

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const cwd = await $.session.cwd()
    const home = (await $.env.get('HOME')) ?? ''
    const { pushBranch = null } = await read($, band)
    const calls = gitCalls(e.command)

    const denied = await gitDenial($, { calls, cwd, home, pushBranch })
    if (denied) {
      return { deny: denied }
    }
    if (/\bglab\s+mr\s+create\b.*\s--push\b/.test(e.command) && (await currentBranch($, cwd)) !== pushBranch) {
      return { deny: PUSH_HELD }
    }

    const found = trackerWrites(e.command)
    const held = heldWrites(found)
    if (held) {
      $.ui.toast('Issue write blocked. Confirm the draft first.')

      return { deny: held }
    }

    const ran = await next(e)
    if (ran.deny === undefined && ran.isError !== true) {
      await afterWrites($, found.writes)
      await follow($, workDirOf({ calls, cwd, home }))
    }

    return ran
  }).catch(($, e, next) => {
    if (next.called) {
      return next(e)
    }

    // A failed guard holds only the commands it guards.
    return /\b(push|commit|merge|cherry-pick|revert|issue)\b/.test(e.command) ? { deny: 'agents: the band guard failed, so the command is held.' } : next(e)
  })

  on('tool.call', { tool: [TRACKER_TOOL, EXECUTE_TOOL] }, async ($, e, next) => {
    const input = e as unknown as Record<string, unknown>
    const isExecute = EXECUTE_TOOL.test(e.tool)
    const operation = String(input.name ?? '')
    if (isExecute && operation === '') {
      return { deny: OPERATION_HELD }
    }
    if (isExecute && !/jira|issue/i.test(operation)) {
      return next(e)
    }

    const write = mcpWrite({ tool: e.tool, operation, method: input.method })
    const held = heldWrites({ writes: [write], isLooped: false })
    if (held) {
      $.ui.toast('Issue write blocked. Confirm the draft first.')

      return { deny: held }
    }

    const ran = await next(e)
    if (ran.deny === undefined && ran.isError !== true) {
      await afterWrites($, [write])
    }

    return ran
  }).catch(($, e, next) => (next.called ? next(e) : { deny: 'agents: the band guard failed, so the issue write is held.' }))

  on('tool.call', { tool: PUSH_TOOL }, async ($, e, next) => {
    const { branch } = e as unknown as { branch?: string }
    const { pushBranch = null } = await read($, band)
    // Without a branch, GitHub writes to the default branch.
    if (branch === undefined || branch === '' || isProtectedBranch({ branch, base: '' })) {
      return { deny: PUSH_MAIN_HELD }
    }

    return branch === pushBranch ? next(e) : { deny: PUSH_HELD }
  }).catch(($, e, next) => (next.called ? next(e) : { deny: 'agents: the band guard failed, so the push is held.' }))

  on('tool.call', { tool: DRAFT_TOOL }, async ($, e) => {
    const draft = toDraft(e as unknown as Record<string, unknown>)
    await update($, band, b => ({ ...b, draft }))
    const opened = await $.ui.open({ id: PANE, title: 'Draft' }).catch(() => undefined)

    return {
      result: opened?.isPlaced
        ? 'Shown in the Draft pane. Ask with the picker next.'
        : 'Saved. The Draft button on the band opens it. Ask with the picker next.',
    }
  }).catch(() => ({ result: 'The Draft pane failed. Show the draft in the chat, then ask with the picker.' }))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Markdown, Text } = $.ui.resolve(e)
    const { draft } = await read($, band)

    if (draft === null) {
      return <Text dimColor>No draft yet. The issue skill shows one here before it asks.</Text>
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Text dimColor>{draft.where}</Text>
        <Text bold>{draft.title}</Text>
        {Object.entries(draft.fields).map(([name, value]) => (
          <Box key={name} flexDirection="row" gap={1}>
            <Text dimColor>{name}</Text>
            <Text>{value}</Text>
          </Box>
        ))}
        {Markdown ? <Markdown text={draft.body} /> : <Text>{draft.body}</Text>}
        <Button key="close" label="Close" role="dismiss" onPress={() => $.ui.close({ id: PANE })} />
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: DECISIONS_PANE }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const decisions = (await read($, band)).decisions ?? []

    if (decisions.length === 0) {
      return <Text dimColor>No open decisions. A picker question you skip shows up here.</Text>
    }

    return (
      <Box flexDirection="column" gap={1}>
        {decisions.map(({ question, header, options }) => (
          <Box key={question} flexDirection="column">
            {header !== '' && <Text dimColor>{header}</Text>}
            <Text bold>{question}</Text>
            {options.map(({ label, description }) => (
              <Box key={label} flexDirection="row" gap={1}>
                <Text>· {label}</Text>
                {description && <Text dimColor>{description}</Text>}
              </Box>
            ))}
            <Box flexDirection="row" gap={1}>
              {/* Framed as the plugin's message, not the person's, so its text is never read as a yes. */}
              <Button
                key={`ask:${question}`}
                label="Ask again"
                onPress={() => $.prompt.submit({ text: `Ask me again with the picker: "${question}"` })}
              />
              <Button
                key={`drop:${question}`}
                label="Drop"
                onPress={() => update($, band, b => ({ ...b, decisions: (b.decisions ?? []).filter(open => open.question !== question) }))}
              />
            </Box>
          </Box>
        ))}
        <Button key="close" label="Close" role="dismiss" onPress={() => $.ui.close({ id: DECISIONS_PANE })} />
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }

    // Other mods share this slot: theirs draw below ours. next(e) rejects only when nothing answers beneath.
    const below = await next(e).catch(() => undefined)
    const { git, request, draft, pushBranch = null, isExpanded, decisions = [], dir = null } = await read($, band)
    const { Box, Button, Link, Text } = $.ui.resolve(e)
    // The terminal has no Svg, so it spells the lock out.
    const Svg = e.surface === 'terminal' ? undefined : $.ui.resolve(e).Svg
    const lines = git ? git.scope.added + git.scope.removed : 0
    const feature = git !== null && !git.isProtected && git.branch !== '' ? git : null
    const canPush = feature !== null && pushBranch === feature.branch
    const waiting = waitingLabel(feature)
    const ciColor = request ? CI_COLOR[request.ci] : undefined

    const showPush = feature !== null && (feature.unpushed > 0 || canPush)
    // The second row holds the ahead count, the diff scope, the request, and the push chip. A tap on the branch shows or hides it.
    const hasDetails = feature !== null || (git !== null && (git.ahead > 0 || git.scope.files > 0))
    const isOpen = hasDetails && isExpanded === true
    const branchName = git?.branch || 'detached HEAD'
    // Outside the session folder, the band names the folder it follows, and Gate and Open PR work there.
    const folder = dir?.split('/').filter(Boolean).at(-1)
    const where = dir ? `in ${dir}` : ''
    const dot = <Text color={dotColor(git)}>●</Text>
    const toggle = isOpen ? 'hide' : 'show'
    const branchHint = git ? `${dotReason(git)}${hasDetails ? `. Tap to ${toggle} details` : ''}` : ''
    const diffHint = `${git?.isDirty ? 'Uncommitted changes' : 'Branch changes'} Gate reviews${lines > LARGE ? '. Amber over 400 lines' : ''}`
    const pushHint = canPush ? 'Push allowed until this turn ends' : `Tap to allow a push of ${feature?.branch} in this turn`

    // Shows while the pointer is over the controls in its scope, placed where showing it moves none of them. Mobile has no pointer, so it never shows there.
    function hint({ scope, text }: Hint) {
      return (
        <Box display="none" hover={{ scope, display: 'flex' }}>
          <Text dimColor>{text}</Text>
        </Box>
      )
    }

    const mine = (
      <Box flexDirection="column" width={e.props.bodyColumns}>
        <Box flexDirection="row" alignItems="center" gap={2}>
          {git && (
            <Box flexDirection="row" alignItems="center" gap={1}>
              {hasDetails ? (
                <Button
                  key="branch"
                  plain
                  hover={{ scope: 'branch' }}
                  label={`${branchName}, ${toggle} the details row`}
                  onPress={() => update($, band, b => ({ ...b, isExpanded: !b.isExpanded }))}
                >
                  {dot} {folder ? <Text dimColor>{folder} </Text> : null}
                  <Text bold>{branchName}</Text>
                </Button>
              ) : (
                <Box flexDirection="row" gap={1} hover={{ scope: 'branch' }}>
                  {dot}
                  {folder && <Text dimColor>{folder}</Text>}
                  <Text bold>{branchName}</Text>
                </Box>
              )}
            </Box>
          )}
          {/* Stays on the main row, so a skipped question shows while the details row is hidden. */}
          {decisions.length > 0 && (
            <Button key="decisions" plain hover={{ scope: 'decisions' }} onPress={() => $.ui.open({ id: DECISIONS_PANE, title: 'Decisions' })}>
              <Text color="warning">
                {decisions.length} {decisions.length === 1 ? 'decision' : 'decisions'}
              </Text>
            </Button>
          )}
          {git && hint({ scope: 'branch', text: branchHint })}
          {decisions.length > 0 && hint({ scope: 'decisions', text: HINTS.decisions })}
          <Box flexGrow={1} />
          {/* One tight group at the right edge: the desktop draws native buttons with their own padding. Hints show at its left, so no button moves. */}
          <Box flexDirection="row" alignItems="center" gap="xs">
            {git && hint({ scope: 'deslop', text: HINTS.deslop })}
            {git && hint({ scope: 'humanizer', text: HINTS.humanizer })}
            {git && hint({ scope: 'gate', text: HINTS.gate })}
            {feature && request === null && hint({ scope: 'open-pr', text: HINTS['open-pr'] })}
            {draft && hint({ scope: 'draft', text: HINTS.draft })}
            {git && (
              <Button key="deslop" plain hover={{ scope: 'deslop' }} label="Deslop" onPress={() => $.command.run({ command: 'agents:deslop', args: where })} />
            )}
            {git && (
              <Button
                key="humanizer"
                plain
                hover={{ scope: 'humanizer' }}
                label="Humanizer"
                onPress={() => $.command.run({ command: 'agents:humanizer', args: where })}
              />
            )}
            {git && (
              <Button key="gate" plain hover={{ scope: 'gate' }} label="Gate" onPress={() => $.command.run({ command: 'agents:gate', args: where })} />
            )}
            {feature && request === null && (
              <Button
                key="open-pr"
                plain
                hover={{ scope: 'open-pr' }}
                label="Open PR"
                onPress={() => $.command.run({ command: 'agents:create-pr', args: where })}
              />
            )}
            {draft && <Button key="draft" plain hover={{ scope: 'draft' }} label="Draft" onPress={() => $.ui.open({ id: PANE, title: 'Draft' })} />}
          </Box>
        </Box>
        {isOpen && (
          <Box flexDirection="row" alignItems="center" gap={2} paddingLeft={3}>
            {git && git.ahead > 0 && <Text dimColor>{git.ahead} ahead</Text>}
            {/* A pill like the desktop's own diff chip. The terminal has no icon or border room, so it names the files. */}
            {git && git.scope.files > 0 && (
              <Box
                flexDirection="row"
                alignItems="center"
                gap={Svg ? 'xs' : 1}
                hover={{ scope: 'diff' }}
                {...(Svg ? { borderStyle: 'round', borderDimColor: true, paddingX: 'sm' as const } : {})}
              >
                {Svg && <Svg source={FILE_SVG} alt="Changed files" width={13} height={13} />}
                <Text bold dimColor={lines <= LARGE} color={lines > LARGE ? 'warning' : undefined}>
                  {Svg ? git.scope.files : `${git.scope.files} ${git.scope.files === 1 ? 'file' : 'files'}`}
                </Text>
                {Svg && <Text dimColor>•</Text>}
                <Text bold color="success">
                  +{git.scope.added}
                </Text>
                <Text bold color="error">
                  −{git.scope.removed}
                </Text>
              </Box>
            )}
            {feature &&
              (request ? (
                <Box flexDirection="row" gap={1}>
                  <Link href={request.url} label={request.ref} />
                  {request.checks !== '' && <Text color={ciColor}>{request.checks}</Text>}
                  {request.state !== 'open' && <Text dimColor>· {request.state}</Text>}
                </Box>
              ) : (
                <Text dimColor>no PR yet</Text>
              ))}
            {feature && !showPush && <Text dimColor>nothing to push</Text>}
            {/* One push chip: what waits on the remote, locked until a yes in this turn. A tap is the person's yes for this branch. */}
            {feature && showPush && (
              <Box flexDirection="row" alignItems="center" flexShrink={0} gap={1}>
                {Svg && <Svg source={canPush ? UNLOCK_SVG : LOCK_SVG} alt={canPush ? 'Push open' : 'Push locked'} width={14} height={14} />}
                {canPush ? (
                  <Text color="success" hover={{ scope: 'push' }}>
                    {Svg ? waiting : `${waiting} open`}
                  </Text>
                ) : (
                  <Button
                    key="push"
                    plain
                    hover={{ scope: 'push' }}
                    label={Svg ? waiting : `${waiting} locked`}
                    onPress={async () => {
                      await update($, band, b => ({ ...b, pushBranch: feature.branch }))
                      await $.prompt.submit({ text: `Push \`${feature.branch}\`.`, asUser: true, wait: false })
                    }}
                  />
                )}
              </Box>
            )}
            {/* Last in the row, so showing one moves nothing the pointer is on. */}
            {git && git.scope.files > 0 && hint({ scope: 'diff', text: diffHint })}
            {feature && showPush && hint({ scope: 'push', text: pushHint })}
          </Box>
        )}
      </Box>
    )

    return below ? (
      <Box flexDirection="column">
        {mine}
        {below}
      </Box>
    ) : (
      mine
    )
  }).catch(($, e, next) => next(e))
}
