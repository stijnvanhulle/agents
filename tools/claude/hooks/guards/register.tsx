import { atom, read, update } from 'claude-code'
import type { EngineInterface, PromptSubmitInput, Register } from 'claude-code'

import { gitCalls, pushTargets, trackerWrites } from './git'
import type { GitCall, TrackerWrite, TrackerWrites } from './git'
import type { Draft, Guards } from './types'

type PickerResult = { answers?: Record<string, unknown>; afkTimeoutMs?: number }

type GitCheck = { calls: Array<GitCall>; cwd: string; home: string }

type ToolInput = Record<string, unknown>

// What a tool writes, or a function that reads it from the input. Undefined needs no yes, so it runs.
type ToolKind = TrackerWrite | ((input: ToolInput) => TrackerWrite | undefined)

const PANE = 'agents-draft'
const DRAFT_TOOL = 'mcp__agents__show_draft'
const EMPTY: Guards = { draft: null }
const guards = atom({ plugin: 'agents', key: 'guards' } as const, EMPTY)

// The Jira, GitHub, GitLab, and Linear tools that write an issue or merge a request, by the name after the server's.
const TOOL_KINDS: Record<string, ToolKind> = {
  createJiraIssue: 'create',
  editJiraIssue: 'write',
  transitionJiraIssue: 'write',
  addCommentToJiraIssue: 'write',
  addOrEditJiraIssueComment: 'write',
  issue_write: input => (input.method === 'create' ? 'create' : 'write'),
  create_issue: 'create',
  update_issue: 'write',
  add_issue_comment: 'write',
  update_issue_comment: 'write',
  merge_pull_request: 'merge',
  enable_pr_auto_merge: 'merge',
  create_issue_note: 'write',
  merge_merge_request: 'merge',
  save_issue: input => (input.id ? 'write' : 'create'),
  save_comment: 'write',
  create_comment: 'write',
  CreateIssue: 'create',
  UpdateIssue: 'write',
  BulkUpdateIssue: 'write',
  RestoreIssue: 'write',
  DeleteIssue: 'destroy',
  // Linear comments on pull requests with the same tool, and those need no yes.
  PostComment: input => (/^PullRequest/.test((input.target as { type?: string } | undefined)?.type ?? '') ? undefined : 'write'),
  EditComment: 'write',
  DeleteComment: 'destroy',
  MergePullRequest: 'merge',
  EnablePullRequestAutoMerge: 'merge',
}
const TRACKER_TOOL = new RegExp(`^mcp__.+__(${Object.keys(TOOL_KINDS).join('|')})$`)
// The Atlassian connector's generic write tools, which run any operation by name.
const EXECUTE_TOOL = /^mcp__.+__(executeWrite|executeDestructive)$/
// GitHub and GitLab tools that write commits to a remote branch without git.
const PUSH_TOOL = /^mcp__.+__(push_files|create_or_update_file|delete_file)$/
// Commands that write a commit on the current branch.
const COMMITTING = new Set(['commit', 'merge', 'cherry-pick', 'revert', 'am'])
const BRANCH_FLAGS = new Set(['-c', '-C', '-b', '-B', '--create', '--force-create'])
// A yes to one merge, as a picker answer or a typed instruction: "Merge it", "ok, merge the PR", or "Push and merge #12".
const MERGE_YES =
  /^(?:(?:ok|okay|yes|yep|sure|go ahead|please)[,.!]?\s+)*(?:(?:commit|stage|push|open|approve|squash)\b.*?\band\s+)?merge\s+(?:it\b|(?:(?:the|this|that|my)\s+)?(?:pr|mr|pull request|merge request)\b|[#!]\d+\b)/i
// Words before "merge" that make a message a no.
const NOT_MERGE = /\b(?:don't|do not|never|no|not|wait)\b[^.?!]{0,20}\bmerge\b/i
// A yes to one comment or edit: a picker answer whose verb names the change, such as `Move it` for a new status.
const CHANGE_YES = /^(?:post|update|move|close|reopen) it\b/i

const CREATE_HELD = 'agents: issue create held. Show the draft and ask with the `ask` skill first. Each `Create it` answer opens one create.'
const WRITE_HELD =
  'agents: issue change held. Ask with the `ask` skill first, with a yes whose verb names the change: `Post it` for a comment, `Update it` for fields, `Move it` for a status or sprint, `Close it`, or `Reopen it`. Each such answer opens one comment or edit. A comment on a PR needs no yes: post it with `gh pr comment`.'
const DESTROY_HELD = 'agents: issue deletes and transfers are always held. Ask the person to do it themselves.'
const MERGE_HELD =
  'agents: PR or MR merge held. Ask with the `ask` skill and name the request first. Each answer that starts with "Merge it" or "Merge the PR", or the person typing it, merges one in this turn.'
const LOOP_HELD = 'agents: issue writes and PR or MR merges inside a loop, xargs, or a bulk call are held. Run one per command.'
const OPERATION_HELD = 'agents: an Atlassian write without an operation name is held.'
const PUSH_MAIN_HELD = 'agents: pushes to the default branch, main, or master are blocked. Push a feature branch.'

// The yeses and the writes they allowed in this turn. A reload sets them to zero, so it can only hold more writes, never fewer.
const NO_YESES = { createYeses: 0, creates: 0, changeYeses: 0, changes: 0, mergeYeses: 0, merges: 0 }
const turn = { ...NO_YESES }

function isProtectedBranch({ branch, base }: { branch: string; base: string }): boolean {
  return branch === base || branch === 'main' || branch === 'master'
}

// A prompt the person typed, here or from a phone. A plugin's prompt never counts, so no button or mod speaks for them.
function isPerson(e: PromptSubmitInput): boolean {
  return e.isMeta !== true && (e.origin.kind === 'composer' || e.origin.kind === 'bridge')
}

// shortcut: a regex reading of a typed instruction. A question or "don't merge the PR" is no yes. The picker is the main road.
function isMergeYes(text: string): boolean {
  const plain = text.replace(/[‘’]/g, "'").trim()
  const first = plain.split(/(?<=[.!?])\s/)[0] ?? ''

  return MERGE_YES.test(first) && !first.endsWith('?') && !NOT_MERGE.test(plain)
}

function pickerResultOf(ran: unknown): PickerResult | undefined {
  return (ran as { result?: PickerResult }).result
}

// The labels the person picked, multi-select ones split at commas. A picker that resolved while the person was away answers nothing.
function answersOf(result: PickerResult | undefined): Array<string> {
  if (result === undefined || result.afkTimeoutMs !== undefined) {
    return []
  }

  return Object.values(result.answers ?? {}).flatMap(answer => (typeof answer === 'string' ? answer.split(/,\s*/) : []))
}

function resetTurn(): void {
  Object.assign(turn, NO_YESES)
}

function count({ writes, kind }: { writes: Array<TrackerWrite>; kind: TrackerWrite }): number {
  return writes.filter(write => write === kind).length
}

// Why a line's writes are held: each `Merge it` answer merges one PR or MR, each `Create it` opens one issue, and each answer such as `Post it` or `Move it` allows one comment or edit.
function heldWrites({ writes, isLooped }: Omit<TrackerWrites, 'threads'>): string | undefined {
  if (writes.length === 0) {
    return undefined
  }
  if (writes.includes('destroy')) {
    return DESTROY_HELD
  }
  if (isLooped) {
    return LOOP_HELD
  }
  if (turn.merges + count({ writes, kind: 'merge' }) > turn.mergeYeses) {
    return MERGE_HELD
  }
  if (turn.creates + count({ writes, kind: 'create' }) > turn.createYeses) {
    return CREATE_HELD
  }

  return turn.changes + count({ writes, kind: 'write' }) > turn.changeYeses ? WRITE_HELD : undefined
}

// Denies a held write, and says so in a toast.
function hold($: EngineInterface, held: string) {
  $.ui.toast(held === MERGE_HELD ? 'PR or MR merge blocked. Say yes first.' : 'Issue write blocked. Confirm the draft first.')

  return { deny: held }
}

async function afterWrites($: EngineInterface, writes: Array<TrackerWrite>) {
  const creates = count({ writes, kind: 'create' })
  turn.creates += creates
  turn.changes += count({ writes, kind: 'write' })
  turn.merges += count({ writes, kind: 'merge' })

  if (creates > 0) {
    // The draft was created, so the pane has nothing left to show.
    await update($, guards, g => ({ ...g, draft: null }))
    await $.ui.close({ id: PANE }).catch(() => undefined)
  }
}

// What an Atlassian operation writes, such as `createJiraIssue` through `executeWrite`.
function operationKind({ tool, operation }: { tool: string; operation: string }): TrackerWrite {
  if (tool.endsWith('__executeDestructive') || /^(?:delete|transfer)/i.test(operation)) {
    return 'destroy'
  }

  return /^(?:create|clone)/i.test(operation) ? 'create' : 'write'
}

function toolKind({ tool, input }: { tool: string; input: ToolInput }): TrackerWrite | undefined {
  const kind = TOOL_KINDS[tool.split('__').at(-1) ?? '']

  return typeof kind === 'function' ? kind(input) : kind
}

async function run($: EngineInterface, argv: Array<string>, cwd: string) {
  const ran = await $.process.run(argv, { cwd, timeoutMs: 15_000 }).catch(() => undefined)

  return ran?.exitCode === 0 ? ran.stdout : undefined
}

// One write per thread that is an issue. GitHub gives issues and pull requests one path, so this looks each up, and a failed lookup counts as an issue.
async function issueComments($: EngineInterface, { threads, cwd }: { threads: Array<string>; cwd: string }): Promise<Array<TrackerWrite>> {
  const writes: Array<TrackerWrite> = []
  for (const thread of threads) {
    const pull = await run($, ['gh', 'api', thread, '--jq', '.pull_request.url // empty'], cwd)
    if (!pull?.trim()) {
      writes.push('write')
    }
  }

  return writes
}

// The writes of a tracker tool call. GitHub comments on issues and pull requests with one tool, so that one is looked up.
async function toolWrites($: EngineInterface, { tool, input }: { tool: string; input: ToolInput }): Promise<Array<TrackerWrite>> {
  if (EXECUTE_TOOL.test(tool)) {
    return [operationKind({ tool, operation: String(input.name ?? '') })]
  }
  if (tool.endsWith('__add_issue_comment')) {
    const thread = `repos/${input.owner}/${input.repo}/issues/${input.issue_number}`

    return issueComments($, { threads: [thread], cwd: await $.session.cwd() })
  }

  const write = toolKind({ tool, input })

  return write === undefined ? [] : [write]
}

// The branch checked out in a folder: '' on a detached HEAD, undefined when git can't read it.
async function currentBranch($: EngineInterface, cwd: string) {
  return (await run($, ['git', 'branch', '--show-current'], cwd))?.trim()
}

async function defaultBranch($: EngineInterface, cwd: string) {
  const head = await run($, ['git', 'symbolic-ref', '--short', 'refs/remotes/origin/HEAD'], cwd)

  return head?.trim().replace(/^origin\//, '') || 'main'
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

// Why a shell line's commits or pushes are held, or undefined to let it run. A branch an earlier call in the line moves to counts for the calls after it.
async function gitDenial($: EngineInterface, { calls, cwd, home }: GitCheck): Promise<string | undefined> {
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
  }

  return undefined
}

function toDraft(input: ToolInput): Draft {
  const fields = typeof input.fields === 'object' && input.fields !== null ? (input.fields as Record<string, unknown>) : {}

  return {
    where: String(input.where ?? ''),
    title: String(input.title ?? ''),
    fields: Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, String(value)])),
    body: String(input.body ?? ''),
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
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
      .catch(() => $.ui.status('agents: the Draft tool did not register'))

    return next(e)
  })

  on('prompt.submit', ($, e, next) => {
    if (isPerson(e)) {
      resetTurn()
      turn.mergeYeses = isMergeYes(e.text) ? 1 : 0
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', ($, e, next) => {
    // A yes lasts one turn: the next turn, even one a notification or a schedule starts, asks again.
    if (e.agentId === undefined) {
      resetTurn()
    }

    return next(e)
  })

  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    const ran = await next(e)
    const answers = answersOf(pickerResultOf(ran))
    // Only the issue skill's own answers count, not "Create the branch".
    turn.createYeses += answers.filter(label => /^create it\b/i.test(label)).length
    turn.changeYeses += answers.filter(label => CHANGE_YES.test(label)).length
    turn.mergeYeses += answers.filter(label => MERGE_YES.test(label)).length

    return ran
  }).catch(($, e, next) => next(e))

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const cwd = await $.session.cwd()
    const home = (await $.env.get('HOME')) ?? ''

    const denied = await gitDenial($, { calls: gitCalls(e.command), cwd, home })
    if (denied) {
      return { deny: denied }
    }

    const found = trackerWrites(e.command)
    const writes = [...found.writes, ...(await issueComments($, { threads: found.threads, cwd }))]
    const held = heldWrites({ writes, isLooped: found.isLooped })
    if (held) {
      return hold($, held)
    }

    const ran = await next(e)
    if (ran.deny === undefined && ran.isError !== true) {
      await afterWrites($, writes)
    }

    return ran
  }).catch(($, e, next) => {
    if (next.called) {
      return next(e)
    }

    // A failed guard holds only the commands it guards.
    return /\b(push|commit|merge|cherry-pick|revert|issue|pr|mr|pulls|merge_requests|graphql)\b/.test(e.command)
      ? { deny: 'agents: the guard failed, so the command is held.' }
      : next(e)
  })

  on('tool.call', { tool: [TRACKER_TOOL, EXECUTE_TOOL] }, async ($, e, next) => {
    const input = e as unknown as ToolInput
    const isExecute = EXECUTE_TOOL.test(e.tool)
    const operation = String(input.name ?? '')
    if (isExecute && operation === '') {
      return { deny: OPERATION_HELD }
    }
    if (isExecute && !/jira|issue/i.test(operation)) {
      return next(e)
    }

    const writes = await toolWrites($, { tool: e.tool, input })
    const held = heldWrites({ writes, isLooped: e.tool.endsWith('__BulkUpdateIssue') })
    if (held) {
      return hold($, held)
    }

    const ran = await next(e)
    if (ran.deny === undefined && ran.isError !== true) {
      await afterWrites($, writes)
    }

    return ran
  }).catch(($, e, next) => (next.called ? next(e) : { deny: 'agents: the guard failed, so the write is held.' }))

  on('tool.call', { tool: PUSH_TOOL }, ($, e, next) => {
    const { branch } = e as unknown as { branch?: string }
    // Without a branch, GitHub writes to the default branch.
    const isProtected = branch === undefined || branch === '' || isProtectedBranch({ branch, base: '' })

    return isProtected ? { deny: PUSH_MAIN_HELD } : next(e)
  }).catch(($, e, next) => (next.called ? next(e) : { deny: 'agents: the guard failed, so the push is held.' }))

  on('tool.call', { tool: DRAFT_TOOL }, async ($, e) => {
    const draft = toDraft(e as unknown as ToolInput)
    await update($, guards, g => ({ ...g, draft }))
    const opened = await $.ui.open({ id: PANE, title: 'Draft' }).catch(() => undefined)

    return {
      result: opened?.isPlaced
        ? 'Shown in the Draft pane. Ask with the picker next.'
        : 'The Draft pane did not open. Show the draft in the chat, then ask with the picker.',
    }
  }).catch(() => ({ result: 'The Draft pane failed. Show the draft in the chat, then ask with the picker.' }))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Markdown, Text } = $.ui.resolve(e)
    const { draft } = await read($, guards)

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
}
