import type { On } from 'claude-code'
import { describe, expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

import { gitCalls, pushTargets, trackerWrites } from '../hooks/band/git'

const BAND = {
  plugin: 'agents',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 12, bodyColumns: 100, scroll: { offset: 0, bodyRows: 12 }, view: {} },
} as const

const PANE = {
  plugin: 'agents',
  component: 'Pane',
  requestId: 'agents-draft',
  props: { title: 'Draft', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

const PR = { number: 65 }

// What git and gh answer in a repo on feature/x with one changed and one new file.
const FEATURE: Record<string, string> = {
  'git status --porcelain=v2 --branch':
    '# branch.oid abc\n# branch.head feature/x\n# branch.upstream origin/feature/x\n# branch.ab +2 -0\n1 .M N... 100644 100644 100644 a b src/a.ts\n? new.ts\n',
  'git symbolic-ref --short refs/remotes/origin/HEAD': 'origin/main\n',
  'git diff --shortstat HEAD': ' 1 file changed, 10 insertions(+), 2 deletions(-)\n',
  'git rev-list --count origin/main..HEAD': '2\n',
  'git branch --show-current': 'feature/x\n',
  'git remote get-url origin': 'git@github.com:o/r.git\n',
  'gh pr view --json number': JSON.stringify(PR),
}
const MAIN = { ...FEATURE, 'git branch --show-current': 'main\n' }
// A feature branch level with the remote and without a pull request.
const QUIET: Record<string, string> = {
  ...Object.fromEntries(Object.entries(FEATURE).filter(([command]) => !command.startsWith('gh pr view'))),
  'git status --porcelain=v2 --branch': '# branch.oid abc\n# branch.head feature/x\n# branch.upstream origin/feature/x\n# branch.ab +0 -0\n',
  'git rev-list --count origin/main..HEAD': '0\n',
}

// `byDir` answers for git in another folder, such as a second worktree.
function world(on: On, answers: Record<string, string>, byDir: Record<string, Record<string, string>> = {}) {
  const clock = mock.clock(on)
  on('session.cwd', () => ({ value: '/repo' }))
  on('env.get', () => ({ value: '/home/u' }))
  on('ui.toast', () => ({ value: undefined }))
  on('process.run', ($, e: { argv: readonly string[]; init?: { cwd?: string } }) => {
    const stdout = (byDir[e.init?.cwd ?? ''] ?? answers)[e.argv.join(' ')]

    return { value: stdout === undefined ? { exitCode: 1, stdout: '', stderr: '' } : { exitCode: 0, stdout, stderr: '' } } as never
  })
  on('tool.call', { tool: 'Bash' }, () => ({ result: { stdout: '', stderr: '', interrupted: false }, text: '' }) as never)

  return clock
}

function answer(on: On, label: string) {
  on('tool.call', { tool: 'AskUserQuestion' }, () => ({ result: { answers: { 'Which one?': label } }, text: label }) as never)
}

const ask = ($: Engine) => $.tool.call({ tool: 'AskUserQuestion', questions: [] } as never)

const bash = ($: Engine, command: string) => $.tool.call({ tool: 'Bash', command } as never)

describe('git', () => {
  test('finds git calls behind cd, -C, -c, and env prefixes', () => {
    expect(gitCalls('cd ../app && GIT_TRACE=1 git -c a=b push origin HEAD')).toEqual([{ sub: 'push', args: ['origin', 'HEAD'], dir: '../app' }])
    expect(gitCalls('git -C /r commit -m "x" | cat')).toEqual([{ sub: 'commit', args: ['-m', 'x'], dir: '/r' }])
    expect(gitCalls('ls; echo git')).toEqual([])
  })

  test('leaves redirects out of a git call', () => {
    expect(gitCalls('git push -u origin HEAD 2>&1 | tail -5')).toEqual([{ sub: 'push', args: ['-u', 'origin', 'HEAD'] }])
    expect(gitCalls('git push origin feature/x > out.log 2>/dev/null')).toEqual([{ sub: 'push', args: ['origin', 'feature/x'] }])
    expect(gitCalls('2>&1 git push')).toEqual([{ sub: 'push', args: [] }])
  })

  test('names the branches a push writes', () => {
    expect(pushTargets({ args: ['-u', 'origin', 'HEAD:refs/heads/feature/x'], current: 'feature/x' })).toEqual(['feature/x'])
    expect(pushTargets({ args: [], current: 'main' })).toEqual(['main'])
    expect(pushTargets({ args: ['origin', 'feature/x:main'], current: 'feature/x' })).toEqual(['main'])
    expect(pushTargets({ args: ['--all'], current: 'feature/x' })).toEqual(['*'])
  })

  test('tells an issue create from an issue change', () => {
    expect(trackerWrites('gh issue create --title "x"').writes).toEqual(['create'])
    expect(trackerWrites('glab issue note 12 -m "x"').writes).toEqual(['write'])
    expect(trackerWrites('gh pr view 12').writes).toEqual([])
    expect(trackerWrites('acli jira workitem create --summary "x"').writes).toEqual(['create'])
    expect(trackerWrites('jira issue comment add WC-1 "x"').writes).toEqual(['write'])
    expect(trackerWrites("curl -X POST https://x.atlassian.net/rest/api/3/issue -d '{}'").writes).toEqual(['create'])
    expect(trackerWrites('curl https://x.atlassian.net/rest/api/3/issue/WC-1').writes).toEqual([])
  })
})

describe('push guard', () => {
  test('holds a push until the picker answer starts with Push', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Push and open the PR (Recommended)')

    expect((await bash($, 'git push -u origin HEAD')).deny).toContain('push held')
    await ask($)
    expect((await bash($, 'git push -u origin HEAD')).deny).toBeUndefined()
  })

  test('opens the push for a branch named without backticks, with output redirected', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Push feature/x and open a PR (Recommended)')
    await ask($)

    expect((await bash($, 'git push -u origin HEAD:refs/heads/feature/x 2>&1 | tail -5')).deny).toBeUndefined()
    expect((await bash($, 'git push origin feature/x:main > out.log')).deny).toContain('blocked, even with a yes')
  })

  test('never pushes to main, even after a yes', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Push (Recommended)')
    await ask($)

    expect((await bash($, 'git push origin HEAD:main')).deny).toContain('blocked, even with a yes')
    expect((await bash($, 'git push --all')).deny).toContain('blocked, even with a yes')
  })

  test('opens the push on a typed "push it", not on "don\'t push"', async ($, on) => {
    world(on, FEATURE)
    on('prompt.submit', () => ({ text: '' }) as never)

    await $.prompt.submit({ text: "don't push yet", origin: { kind: 'composer' } } as never)
    expect((await bash($, 'git push')).deny).toContain('push held')
    await $.prompt.submit({ text: 'ok, push it', origin: { kind: 'composer' } } as never)
    expect((await bash($, 'git push')).deny).toBeUndefined()
  })
})

describe('main guard', () => {
  test('blocks a commit on main', async ($, on) => {
    world(on, MAIN)
    expect((await bash($, 'git add . && git commit -m "x"')).deny).toContain('no commits on main')
  })

  test('allows a commit on a feature branch', async ($, on) => {
    world(on, FEATURE)
    expect((await bash($, 'git commit -m "x"')).deny).toBeUndefined()
  })
})

describe('tracker guard', () => {
  test('allows one issue create per yes, and no edit without Post it', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Create it (Recommended)')

    expect((await bash($, 'gh issue create --title "x"')).deny).toContain('issue create held')
    await ask($)
    expect((await bash($, 'gh issue create --title "x"')).deny).toBeUndefined()
    expect((await bash($, 'gh issue edit 3 --add-label bug')).deny).toContain('issue change held')
    expect((await bash($, 'gh issue create --title "y"')).deny).toContain('issue create held')
  })

  test('holds a Jira create through executeWrite, and lets a Confluence write through', async ($, on) => {
    world(on, FEATURE)
    on('tool.call', { tool: 'mcp__atlassian__executeWrite' }, () => ({ result: {}, text: 'ok' }) as never)

    const jira = await $.tool.call({ tool: 'mcp__atlassian__executeWrite', name: 'createJiraIssue', inputs: {} } as never)
    expect(jira.deny).toContain('issue create held')
    const page = await $.tool.call({ tool: 'mcp__atlassian__executeWrite', name: 'createConfluencePage', inputs: {} } as never)
    expect(page.deny).toBeUndefined()
  })

  test('treats a picker answer that only starts with Create as no yes', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Create the branch')
    await ask($)

    expect((await bash($, 'gh issue create --title "x"')).deny).toContain('issue create held')
  })

  test('holds a Jira create without a yes', async ($, on) => {
    world(on, FEATURE)
    on('tool.call', { tool: 'mcp__atlassian__createJiraIssue' }, () => ({ result: {}, text: 'ok' }) as never)

    const ran = await $.tool.call({ tool: 'mcp__atlassian__createJiraIssue', summary: 'x' } as never)
    expect(ran.deny).toContain('issue create held')
  })
})

describe('band', () => {
  test('shows one row of skill buttons, and hides Open PR once the branch has a PR', async ($, on) => {
    const clock = world(on, FEATURE)
    on('tool.register', () => ({ value: { tool: 'mcp__agents__show_draft', dispose: async () => undefined } }) as never)
    on('session.start', ($, e) => ({ cwd: e.cwd }))
    await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true } as never)
    await clock.settle()

    const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
    expect(await ui.find({ key: 'deslop' })).toBeDefined()
    expect(await ui.find({ key: 'humanizer' })).toBeDefined()
    expect(await ui.find({ key: 'gate' })).toBeDefined()
    expect(await ui.find({ key: 'open-pr' })).toBeUndefined()
    expect(await ui.find({ type: 'Text', text: /feature\/x/ })).toBeUndefined()
    await ui.unmount()
  })

  test('shows Open PR on a branch without a PR', async ($, on) => {
    const clock = world(on, QUIET)
    on('tool.register', () => ({ value: { tool: 'mcp__agents__show_draft', dispose: async () => undefined } }) as never)
    on('session.start', ($, e) => ({ cwd: e.cwd }))
    await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true } as never)
    await clock.settle()

    const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
    expect(await ui.find({ key: 'open-pr' })).toBeDefined()
    await ui.unmount()
  })

  test('shows a skipped picker question as a decision until it is dropped or answered', async ($, on) => {
    world(on, FEATURE)
    // The mock picker answers every question but the ones in `skip`.
    const skip = new Set(['Lock style?', 'Push now?'])
    on('tool.call', { tool: 'AskUserQuestion' }, ($, e: { questions: Array<{ question: string }> }) => {
      const answered = e.questions.filter(({ question }) => !skip.has(question))

      return { result: { answers: Object.fromEntries(answered.map(({ question }) => [question, 'Yes'])) }, text: '' } as never
    })
    const pick = (question: string) => ({ question, header: 'Pick', multiSelect: false, options: [{ label: 'Yes', description: 'Do it' }, { label: 'No' }] })
    const askAbout = (...questions: string[]) => $.tool.call({ tool: 'AskUserQuestion', questions: questions.map(pick) } as never)

    await askAbout('Which one?', 'Lock style?', 'Push now?')
    const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
    expect((await ui.find({ type: 'Text', text: '2 decisions' }))?.props.color).toBe('warning')

    const pane = await $.ui.mount({ ...PANE, requestId: 'agents-decisions', surface: 'desktop' })
    expect(await pane.find({ type: 'Text', text: 'Which one?' })).toBeUndefined()
    expect(await pane.find({ type: 'Text', text: 'Lock style?' })).toBeDefined()
    expect(await pane.find({ type: 'Text', text: 'Do it' })).toBeDefined()
    await pane.press({ key: 'drop:Lock style?' })
    expect(await ui.find({ type: 'Text', text: '1 decision' })).toBeDefined()

    skip.clear()
    await askAbout('Push now?')
    expect(await ui.find({ key: 'decisions' })).toBeUndefined()
    await pane.unmount()
    await ui.unmount()
  })

  test('follows the worktree the agent commits in, and runs Deslop, Humanizer, and Open PR there', async ($, on) => {
    // In /work, git answers for feature/y with one commit to push and no pull request.
    const work: Record<string, string> = {
      ...QUIET,
      'git status --porcelain=v2 --branch': '# branch.oid def\n# branch.head feature/y\n# branch.ab +0 -0\n',
      'git rev-list --count origin/main..HEAD': '1\n',
      'git branch --show-current': 'feature/y\n',
    }
    const clock = world(on, QUIET, { '/work': work })
    const runs: Array<{ command: string; args: string }> = []
    on('command.run', ($, e: { command: string; args: string }) => {
      runs.push({ command: e.command, args: e.args })

      return { value: undefined } as never
    })
    on('tool.register', () => ({ value: { tool: 'mcp__agents__show_draft', dispose: async () => undefined } }) as never)
    on('session.start', ($, e) => ({ cwd: e.cwd }))
    await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true } as never)
    await clock.settle()

    const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
    expect(await ui.find({ key: 'open-pr' })).toBeDefined()
    await bash($, 'git -C /work status')
    await bash($, 'cd /work && git commit -m "x"')

    await ui.press({ key: 'deslop' })
    await ui.press({ key: 'humanizer' })
    await ui.press({ key: 'open-pr' })
    expect(runs).toEqual([
      { command: 'agents:deslop', args: 'in /work' },
      { command: 'agents:humanizer', args: 'in /work' },
      { command: 'agents:create-pr', args: 'in /work' },
    ])

    await bash($, 'git commit -m "y"')
    await ui.press({ key: 'gate' })
    expect(runs.at(-1)).toEqual({ command: 'agents:gate', args: '' })
    await ui.unmount()
  })

  test('follows a new worktree, and names its branch in a push yes', async ($, on) => {
    world(on, FEATURE, { '/home/u/wt': { ...FEATURE, 'git branch --show-current': 'feature/wt\n' } })
    answer(on, 'Push and open the PR (Recommended)')

    await bash($, 'git worktree add --no-track -b feature/wt ~/wt origin/main')
    await ask($)

    expect((await bash($, 'git -C ~/wt push -u origin HEAD')).deny).toBeUndefined()
    expect((await bash($, 'git push -u origin HEAD')).deny).toContain('push held')
  })

  test('fills the Draft pane from the show_draft tool', async ($, on) => {
    world(on, FEATURE)
    on('ui.open', () => ({ value: { isPlaced: true } }))

    const ran = await $.tool.call({
      tool: 'mcp__agents__show_draft',
      where: 'o/r',
      title: 'CSV export drops rows after the first 1,000',
      fields: { Type: 'Bug', Labels: 'export' },
      body: 'Steps to reproduce',
    } as never)
    expect(ran.result).toContain('Draft pane')

    const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
    expect(await ui.find({ type: 'Text', text: /CSV export drops rows/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Bug/ })).toBeDefined()
    await ui.unmount()
  })
})
