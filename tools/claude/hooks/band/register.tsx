import { atom, read, update } from 'claude-code'
import type { EngineInterface, PromptSubmitInput, Register } from 'claude-code'

import { gitCalls, parseGithubPr, parseGitlabMr, parseShortstat, parseStatus, pushTargets, trackerWrite } from './git'
import type { Band, Decision, Draft, Git, Request } from './types'

const PANE = 'agents-draft'
const DECISIONS_PANE = 'agents-decisions'
const DRAFT_TOOL = 'mcp__agents__show_draft'
const EMPTY: Band = { git: null, request: null, draft: null, canPush: false, isExpanded: false, decisions: [] }
const band = atom({ plugin: 'agents', key: 'band' } as const, EMPTY)

// Jira, GitHub, and GitLab tools that write an issue or a comment on one.
const TRACKER_TOOL =
  /^mcp__.+__(createJiraIssue|editJiraIssue|addCommentToJiraIssue|addOrEditJiraIssueComment|transitionJiraIssue|issue_write|create_issue|update_issue|add_issue_comment|create_issue_note)$/
// The Atlassian connector's generic write tools, which run any operation by name.
const EXECUTE_TOOL = /^mcp__.+__(executeWrite|executeDestructive)$/
// shortcut: 400 changed lines marks a large diff. Make it an option if that misfires.
const LARGE = 400

// Line icons beside the Push button. Surfaces draw an Svg as an image, so the strokes carry a fixed color that reads on light and dark.
const LOCK_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#8b93a1" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
const FILE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#8b93a1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>'
const UNLOCK_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#3fa66b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.8"/></svg>'

const CREATE_HELD = 'agents: issue create held. Show the draft and ask with the `ask` skill first.'
const WRITE_HELD = 'agents: issue change held. Ask with the `ask` skill first.'
const PUSH_HELD =
  'agents: push held. Ask with the `ask` skill and name the branch. An answer that starts with "Push", or the person typing push, opens it for this turn.'

const isProtected = (branch: string, base: string) => branch === base || branch === 'main' || branch === 'master'

// A turn the person started: typed, sent from a phone, or a band button they pressed.
const isPerson = (e: PromptSubmitInput) =>
  e.isMeta !== true &&
  (e.origin.kind === 'composer' || e.origin.kind === 'bridge' || (e.origin.kind === 'plugin' && e.origin.asUser === true))

// shortcut: a regex reading of "push", so "push it" opens and "don't push" does not. The picker is the main road.
const saysPush = (text: string) => /\bpush\b/i.test(text) && !/\b(don'?t|do not|never|no|not)\b[^.?!]{0,20}\bpush/i.test(text)

// The picker's answers, one label each, multi-select ones split at commas.
function answersOf(ran: unknown): string[] {
  const answers = (ran as { result?: { answers?: Record<string, unknown> } }).result?.answers ?? {}

  return Object.values(answers).flatMap(answer => (typeof answer === 'string' ? answer.split(/,\s*/) : []))
}

type Asked = { question: string; header?: string; options?: Array<{ label: string; description?: string }> }

// The questions a picker left unanswered. A typed reply or a request for another round answers them all.
function skippedOf(questions: Asked[], ran: unknown): Decision[] {
  const result = (ran as { result?: { answers?: Record<string, unknown>; response?: string; followUp?: boolean } }).result
  if (result === undefined || Boolean(result.response) || result.followUp === true) {
    return []
  }

  const answers = result.answers ?? {}

  return questions
    .filter(({ question }) => typeof answers[question] !== 'string' || answers[question] === '')
    .map(({ question, header = '', options = [] }) => ({
      question,
      header,
      options: options.map(({ label, description }) => (description ? { label, description } : { label })),
    }))
}

async function run($: EngineInterface, argv: string[], cwd: string) {
  const ran = await $.process.run(argv, { cwd, timeoutMs: 15_000 }).catch(() => undefined)

  return ran?.exitCode === 0 ? ran.stdout : undefined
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
    base,
    isDefault: isProtected(status.branch, base),
    isDirty,
    hasUpstream: status.hasUpstream,
    ahead,
    unpushed: status.hasUpstream ? status.ahead : ahead,
    scope: { kind: isDirty ? 'changes' : 'branch', ...stat, files: stat.files + status.untracked },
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

async function refresh($: EngineInterface, withRequest: boolean) {
  const cwd = await $.session.cwd()
  const before = await read($, band)
  const git = await readGit($, cwd)
  const isNewBranch = git?.branch !== before.git?.branch
  const request =
    git === null || git.isDefault ? null : withRequest || isNewBranch ? await readRequest($, cwd) : before.request

  await update($, band, b => ({ ...b, git, request }))
}

function resolveDir(dir: string | undefined, cwd: string, home: string) {
  if (dir === undefined) {
    return cwd
  }

  return dir.startsWith('/') ? dir : dir.startsWith('~') ? `${home}${dir.slice(1)}` : `${cwd}/${dir}`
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

// Issue yes answers and issue creates in this turn: one create per yes. A reload starts them over, which only holds more.
const turn = { yeses: 0, creates: 0 }

const heldWrite = (kind: 'create' | 'write') =>
  kind === 'create' ? (turn.creates < turn.yeses ? undefined : CREATE_HELD) : turn.yeses > 0 ? undefined : WRITE_HELD

async function afterWrite($: EngineInterface, kind: 'create' | 'write') {
  if (kind === 'create') {
    turn.creates += 1
    await update($, band, b => ({ ...b, draft: null }))
    await $.ui.close({ id: PANE }).catch(() => undefined)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await update($, band, b => ({ ...b, canPush: false }))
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
      void read($, band)
        .then(b => refresh($, b.request?.ci === 'running'))
        .catch(() => undefined)
    })

    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    if (isPerson(e)) {
      turn.yeses = /\b(create|post) it\b/i.test(e.text) ? 1 : 0
      turn.creates = 0
      const canPush = saysPush(e.text)
      await update($, band, b => ({ ...b, canPush }))
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      void refresh($, true).catch(() => undefined)
    }

    return next(e)
  })

  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    const ran = await next(e)
    const answers = answersOf(ran)
    // Only the issue skill's own answers count, not "Create the branch".
    turn.yeses += answers.filter(answer => /^(create|post) it\b/i.test(answer)).length
    if (answers.some(answer => /^push\b/i.test(answer))) {
      await update($, band, b => ({ ...b, canPush: true }))
    }

    // A question asked again replaces its open decision: gone when answered, back when skipped again.
    const questions = ((e as unknown as { questions?: Asked[] }).questions ?? []).filter(asked => typeof asked.question === 'string')
    const asked = new Set(questions.map(({ question }) => question))
    const skipped = skippedOf(questions, ran)
    await update($, band, b => ({ ...b, decisions: [...(b.decisions ?? []).filter(({ question }) => !asked.has(question)), ...skipped] }))

    return ran
  }).catch(($, e, next) => next(e))

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    const cwd = await $.session.cwd()
    const home = (await $.env.get('HOME')) ?? ''
    const { canPush } = await read($, band)

    for (const call of gitCalls(e.command).filter(call => call.sub === 'commit' || call.sub === 'push')) {
      const dir = resolveDir(call.dir, cwd, home)
      const current = (await run($, ['git', 'branch', '--show-current'], dir))?.trim() ?? ''
      const base = await defaultBranch($, dir)

      if (call.sub === 'commit' && isProtected(current, base)) {
        $.ui.toast(`Commit blocked on ${current}. Branch first.`)

        return { deny: `agents: no commits on ${current}. Create a branch first with the \`branch\` skill.` }
      }
      if (call.sub === 'push' && pushTargets(call.args, current).some(target => target === '*' || isProtected(target, base))) {
        return { deny: `agents: pushes to ${base}, main, or master are blocked, even with a yes. Push a feature branch.` }
      }
      if (call.sub === 'push' && !canPush) {
        return { deny: PUSH_HELD }
      }
    }
    if (/\bglab\s+mr\s+create\b.*\s--push\b/.test(e.command) && !canPush) {
      return { deny: PUSH_HELD }
    }

    const write = trackerWrite(e.command)
    const held = write && heldWrite(write)
    if (held) {
      $.ui.toast('Issue write blocked. Confirm the draft first.')

      return { deny: held }
    }

    const ran = await next(e)
    if (write && ran.deny === undefined && ran.isError !== true) {
      await afterWrite($, write)
    }

    return ran
  }).catch(($, e, next) => {
    if (next.called) {
      return next(e)
    }

    // A failed guard holds only the commands it guards.
    return /\b(push|commit|issue)\b/.test(e.command) ? { deny: 'agents: the band guard failed, so the command is held.' } : next(e)
  })

  on('tool.call', { tool: [TRACKER_TOOL, EXECUTE_TOOL] }, async ($, e, next) => {
    const input = e as unknown as Record<string, unknown>
    const isExecute = EXECUTE_TOOL.test(e.tool)
    const operation = String(input.name ?? '')
    if (isExecute && !/jira|issue/i.test(operation)) {
      return next(e)
    }

    const isCreate = isExecute
      ? /^create/i.test(operation)
      : /__(createJiraIssue|create_issue)$/.test(e.tool) || (e.tool.endsWith('__issue_write') && input.method === 'create')
    const write = isCreate ? 'create' : 'write'
    const held = heldWrite(write)
    if (held) {
      $.ui.toast('Issue write blocked. Confirm the draft first.')

      return { deny: held }
    }

    const ran = await next(e)
    if (ran.deny === undefined && ran.isError !== true) {
      await afterWrite($, write)
    }

    return ran
  }).catch(($, e, next) => (next.called ? next(e) : { deny: 'agents: the band guard failed, so the issue write is held.' }))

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
              <Button
                key={`ask:${question}`}
                label="Ask again"
                onPress={() => $.prompt.submit({ text: `Ask me again with the picker: "${question}"`, asUser: true })}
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
    const { git, request, draft, canPush, isExpanded, decisions = [] } = await read($, band)
    const { Box, Button, Link, Text } = $.ui.resolve(e)
    // The terminal has no Svg, so it spells the lock out.
    const Svg = e.surface === 'terminal' ? undefined : $.ui.resolve(e).Svg
    const lines = git ? git.scope.added + git.scope.removed : 0
    const feature = git !== null && !git.isDefault ? git : null
    const waiting = feature === null || feature.unpushed === 0 ? 'push' : feature.hasUpstream ? `${feature.unpushed} to push` : 'not pushed'
    const ciColor =
      request?.ci === 'passed' ? 'success' : request?.ci === 'failed' ? 'error' : request?.ci === 'running' ? 'warning' : undefined

    const showPush = feature !== null && (feature.unpushed > 0 || canPush)
    // The second row holds the ahead count, the diff scope, the request, and the push chip. A tap on the branch shows or hides it.
    const hasDetails = feature !== null || (git !== null && (git.ahead > 0 || git.scope.files > 0))
    const isOpen = hasDetails && isExpanded === true
    // Green on a clean feature branch, amber with uncommitted changes, red on the default branch.
    const dot = <Text color={git?.isDefault ? 'error' : git?.isDirty ? 'warning' : 'success'}>●</Text>

    const mine = (
      <Box flexDirection="column" width={e.props.bodyColumns}>
        <Box flexDirection="row" alignItems="center" gap={2}>
          {git && (
            <Box flexDirection="row" alignItems="center" gap={1}>
              {hasDetails ? (
                <Button
                  key="branch"
                  plain
                  label={`${git.branch}, ${isOpen ? 'hide' : 'show'} the details row`}
                  onPress={() => update($, band, b => ({ ...b, isExpanded: !b.isExpanded }))}
                >
                  {dot} <Text bold>{git.branch}</Text>
                </Button>
              ) : (
                <Box flexDirection="row" gap={1}>
                  {dot}
                  <Text bold>{git.branch}</Text>
                </Box>
              )}
            </Box>
          )}
          {/* Stays on the main row, so a skipped question shows while the details row is hidden. */}
          {decisions.length > 0 && (
            <Button key="decisions" plain onPress={() => $.ui.open({ id: DECISIONS_PANE, title: 'Decisions' })}>
              <Text color="warning">
                {decisions.length} {decisions.length === 1 ? 'decision' : 'decisions'}
              </Text>
            </Button>
          )}
          <Box flexGrow={1} />
          {/* One tight group at the right edge: the desktop draws native buttons with their own padding. */}
          <Box flexDirection="row" alignItems="center" gap="xs">
            {git && <Button key="gate" plain label="Gate" onPress={() => $.command.run({ command: 'agents:gate', args: '' })} />}
            {feature && request === null && (
              <Button key="open-pr" plain label="Open PR" onPress={() => $.command.run({ command: 'agents:create-pr', args: '' })} />
            )}
            {draft && <Button key="draft" plain label="Draft" onPress={() => $.ui.open({ id: PANE, title: 'Draft' })} />}
          </Box>
        </Box>
        {isOpen && (
          <Box flexDirection="row" alignItems="center" gap={2} paddingLeft={2}>
            {git && git.ahead > 0 && <Text dimColor>{git.ahead} ahead</Text>}
            {/* A pill like the desktop's own diff chip. The terminal has no icon or border room, so it names the files. */}
            {git && git.scope.files > 0 && (
              <Box
                flexDirection="row"
                alignItems="center"
                gap={Svg ? 'xs' : 1}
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
            {/* One push chip: what waits on the remote, locked until a yes in this turn. Locked, a tap asks to push. */}
            {feature && showPush && (
              <Box flexDirection="row" alignItems="center" flexShrink={0} gap={1}>
                {Svg && <Svg source={canPush ? UNLOCK_SVG : LOCK_SVG} alt={canPush ? 'Push open' : 'Push locked'} width={14} height={14} />}
                {canPush ? (
                  <Text color="success">{Svg ? waiting : `${waiting} open`}</Text>
                ) : (
                  <Button
                    key="push"
                    plain
                    label={Svg ? waiting : `${waiting} locked`}
                    onPress={() => $.prompt.submit({ text: `Push \`${feature.branch}\`.`, asUser: true })}
                  />
                )}
              </Box>
            )}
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
