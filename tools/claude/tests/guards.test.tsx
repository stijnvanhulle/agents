import type { On } from 'claude-code'
import { describe, expect, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

import { gitCalls, pushTargets, trackerWrites } from '../hooks/guards/git'

const PANE = {
  plugin: 'agents',
  component: 'Pane',
  requestId: 'agents-draft',
  props: { title: 'Draft', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

// What git answers in a repo on feature/x.
const FEATURE: Record<string, string> = {
  'git symbolic-ref --short refs/remotes/origin/HEAD': 'origin/main\n',
  'git branch --show-current': 'feature/x\n',
}
// What gh answers for o/r, where 12 is a pull request and 3 is an issue.
const THREADS: Record<string, string> = {
  ...FEATURE,
  'gh api repos/o/r/issues/12 --jq .pull_request.url // empty': 'https://api.github.com/repos/o/r/pulls/12\n',
  'gh api repos/o/r/issues/3 --jq .pull_request.url // empty': '',
}
const MAIN = { ...FEATURE, 'git branch --show-current': 'main\n' }

// `byDir` answers for git in another folder, such as a second worktree.
function world(on: On, answers: Record<string, string>, byDir: Record<string, Record<string, string>> = {}) {
  on('session.cwd', () => ({ value: '/repo' }))
  on('env.get', () => ({ value: '/home/u' }))
  on('ui.toast', () => ({ value: undefined }))
  on('process.run', ($, e: { argv: readonly string[]; init?: { cwd?: string } }) => {
    const stdout = (byDir[e.init?.cwd ?? ''] ?? answers)[e.argv.join(' ')]

    return { value: stdout === undefined ? { exitCode: 1, stdout: '', stderr: '' } : { exitCode: 0, stdout, stderr: '' } } as never
  })
  on('tool.call', { tool: 'Bash' }, () => ({ result: { stdout: '', stderr: '', interrupted: false }, text: '' }) as never)
  // Any MCP server but the plugin's own answers ok, so only the guard can deny a call.
  on('tool.call', { tool: /^mcp__(?!agents__)/ }, () => ({ result: {}, text: 'ok' }) as never)
}

function answer(on: On, label: string) {
  on('tool.call', { tool: 'AskUserQuestion' }, () => ({ result: { answers: { 'Which one?': label } }, text: label }) as never)
}

const ask = ($: Engine) => $.tool.call({ tool: 'AskUserQuestion', questions: [] } as never)

const bash = ($: Engine, command: string) => $.tool.call({ tool: 'Bash', command } as never)

const callTool = ($: Engine, tool: string, input: Record<string, unknown> = {}) => $.tool.call({ tool, ...input } as never)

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

  test('reads the Linear CLI and API as issue writes', () => {
    expect(trackerWrites('linear issue create -t "x"').writes).toEqual(['create'])
    expect(trackerWrites('linear issue update ENG-1 -s started').writes).toEqual(['write'])
    expect(trackerWrites('linear issue comment add ENG-1 -b "x"').writes).toEqual(['write'])
    expect(trackerWrites('linear issue delete ENG-1').writes).toEqual(['destroy'])
    expect(trackerWrites('linear issue comment list ENG-1').writes).toEqual([])
    expect(trackerWrites(`curl https://api.linear.app/graphql --data '{"query":"mutation { issueCreate(input: {}) { success } }"}'`).writes).toEqual(['create'])
    expect(trackerWrites(`curl https://api.linear.app/graphql --data '{"query":"{ viewer { id } }"}'`).writes).toEqual([])
  })

  test('leaves a PR or MR open out of the writes', () => {
    expect(trackerWrites('gh pr create --fill').writes).toEqual([])
    expect(trackerWrites('glab mr new --fill --yes').writes).toEqual([])
    expect(trackerWrites('gh api --method POST repos/o/r/pulls -f title=x -f head=feature/x -f base=main').writes).toEqual([])
    expect(trackerWrites("curl -X POST https://gitlab.com/api/v4/projects/1/merge_requests -d '{}'").writes).toEqual([])
    expect(trackerWrites('git push --push-option=merge_request.create origin HEAD').writes).toEqual([])
    expect(trackerWrites('gh pr edit 12 --title x').writes).toEqual([])
  })

  test('leaves a PR or MR comment or review out of the writes', () => {
    expect(trackerWrites('gh pr comment 12 --body x').writes).toEqual([])
    expect(trackerWrites('gh pr review 12 --approve').writes).toEqual([])
    expect(trackerWrites('gh pr close 12 --comment x').writes).toEqual([])
    expect(trackerWrites('glab mr note create 12 --message x').writes).toEqual([])
    expect(trackerWrites('gh api --method POST repos/o/r/pulls/12/reviews --input review.json').writes).toEqual([])
    expect(trackerWrites('gh api repos/o/r/pulls/12/comments/3/replies -f body="see /issues/3"').writes).toEqual([])
  })

  test('names the thread a REST comment goes to, and no other issue write', () => {
    expect(trackerWrites('gh api repos/o/r/issues/12/comments -f body=x')).toEqual({ writes: [], threads: ['repos/o/r/issues/12'], isLooped: false })
    expect(trackerWrites('gh api repos/o/r/issues/$N/comments -f body=x')).toEqual({ writes: ['write'], threads: [], isLooped: false })
    expect(trackerWrites('gh api -X PATCH repos/o/r/issues/12 -f state=closed')).toEqual({ writes: ['write'], threads: [], isLooped: false })
    expect(trackerWrites('gh api repos/o/r/issues/12/comments')).toEqual({ writes: [], threads: [], isLooped: false })
  })

  test('reads an issue create whose title says graphql or links a request', () => {
    expect(trackerWrites('gh api repos/o/r/issues -f title="graphql fails"').writes).toEqual(['create'])
    expect(trackerWrites('glab api projects/1/issues/3/notes -f body="see https://gitlab.com/o/r/-/merge_requests/5/merge"').writes).toEqual(['write'])
  })

  test('tells a PR or MR merge from a local git merge', () => {
    expect(trackerWrites('gh pr merge 12 --squash').writes).toEqual(['merge'])
    expect(trackerWrites('gh pr merge -R o/r 12 --auto').writes).toEqual(['merge'])
    expect(trackerWrites('glab mr accept 12').writes).toEqual(['merge'])
    expect(trackerWrites('gh api -XPUT repos/o/r/pulls/12/merge').writes).toEqual(['merge'])
    expect(trackerWrites('curl -XPUT https://gitlab.com/api/v4/projects/1/merge_requests/12/merge').writes).toEqual(['merge'])
    expect(trackerWrites("gh api graphql -f query='mutation { mergePullRequest(input: {}) { clientMutationId } }'").writes).toEqual(['merge'])
    expect(trackerWrites('git push -o merge_request.auto_merge origin HEAD').writes).toEqual(['merge'])
    expect(trackerWrites('gh pr merge 12 --disable-auto').writes).toEqual([])
    expect(trackerWrites('gh api repos/o/r/pulls/12/merge').writes).toEqual([])
    expect(trackerWrites('git merge origin/main').writes).toEqual([])
  })
})

describe('request guard', () => {
  test('opens a PR or MR without a yes', async ($, on) => {
    world(on, FEATURE)

    expect((await bash($, 'git push -u origin HEAD && gh pr create --fill')).deny).toBeUndefined()
    expect((await bash($, 'git push -o merge_request.create origin HEAD')).deny).toBeUndefined()
    expect((await callTool($, 'mcp__github__create_pull_request', { head: 'feature/x', base: 'main' })).deny).toBeUndefined()
  })

  test('holds a merge until the picker answer names it, one merge per yes', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Merge the PR (Recommended)')

    expect((await bash($, 'gh pr merge 12 --squash')).deny).toContain('PR or MR merge held')
    await ask($)
    expect((await bash($, 'gh pr merge 12 --squash')).deny).toBeUndefined()
    expect((await bash($, 'gh pr merge 13 --squash')).deny).toContain('PR or MR merge held')
  })

  test('treats an answer that merges a branch as no yes', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Merge main into PR 12')
    await ask($)

    expect((await bash($, 'gh pr merge 12')).deny).toContain('PR or MR merge held')
  })

  test('merges on a typed "merge it", not on "don\'t merge the PR"', async ($, on) => {
    world(on, FEATURE)
    on('prompt.submit', () => ({ text: '' }) as never)
    await $.prompt.submit({ text: "don't merge the PR yet", origin: { kind: 'composer' } } as never)

    expect((await bash($, 'gh pr merge 12')).deny).toContain('PR or MR merge held')
    await $.prompt.submit({ text: 'ok, push and merge it', origin: { kind: 'composer' } } as never)
    expect((await bash($, 'gh pr merge 12')).deny).toBeUndefined()
  })

  test('holds a merge inside a loop, even after a yes', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Merge it')
    await ask($)

    expect((await bash($, 'for n in 1 2; do gh pr merge "$n"; done')).deny).toContain('inside a loop')
  })

  test('holds the merge tools of GitHub and Linear without a yes', async ($, on) => {
    world(on, FEATURE)

    expect((await callTool($, 'mcp__github__merge_pull_request')).deny).toContain('PR or MR merge held')
    expect((await callTool($, 'mcp__Linear__MergePullRequest')).deny).toContain('PR or MR merge held')
  })

  test('comments on and reviews a PR or MR without a yes', async ($, on) => {
    world(on, THREADS)

    expect((await bash($, 'gh pr comment 12 --body x')).deny).toBeUndefined()
    expect((await bash($, 'gh pr review 12 --request-changes --body x')).deny).toBeUndefined()
    expect((await bash($, 'glab mr note create 12 --message x')).deny).toBeUndefined()
    expect((await bash($, 'for n in 1 2; do gh pr comment "$n" --body x; done')).deny).toBeUndefined()
    expect((await callTool($, 'mcp__github__pull_request_review_write', { method: 'create', event: 'APPROVE' })).deny).toBeUndefined()
    expect((await callTool($, 'mcp__github__add_reply_to_pull_request_comment')).deny).toBeUndefined()
    expect((await callTool($, 'mcp__Linear__SubmitPullRequestReview')).deny).toBeUndefined()
    expect((await callTool($, 'mcp__Linear__PostComment', { target: { type: 'PullRequest', id: 'x' } })).deny).toBeUndefined()
  })

  test('looks up whether a comment on a number lands on a PR or an issue', async ($, on) => {
    world(on, THREADS)
    const tool = 'mcp__github__add_issue_comment'

    expect((await bash($, 'gh api repos/o/r/issues/12/comments -f body=x')).deny).toBeUndefined()
    expect((await bash($, 'gh api repos/o/r/issues/3/comments -f body=x')).deny).toContain('issue change held')
    expect((await callTool($, tool, { owner: 'o', repo: 'r', issue_number: 12 })).deny).toBeUndefined()
    expect((await callTool($, tool, { owner: 'o', repo: 'r', issue_number: 3 })).deny).toContain('issue change held')
  })

  test('holds a comment as an issue one when the lookup fails', async ($, on) => {
    world(on, FEATURE)

    expect((await bash($, 'gh api repos/o/r/issues/12/comments -f body=x')).deny).toContain('issue change held')
  })
})

describe('push guard', () => {
  test('lets a push to a feature branch run without a yes', async ($, on) => {
    world(on, FEATURE)

    expect((await bash($, 'git push -u origin HEAD')).deny).toBeUndefined()
    expect((await bash($, 'git push -u origin HEAD:refs/heads/feature/x 2>&1 | tail -5')).deny).toBeUndefined()
  })

  test('blocks a push to main', async ($, on) => {
    world(on, FEATURE)

    expect((await bash($, 'git push origin HEAD:main')).deny).toContain('pushes to the default branch')
    expect((await bash($, 'git push origin feature/x:main > out.log')).deny).toContain('pushes to the default branch')
    expect((await bash($, 'git push --all')).deny).toContain('pushes to the default branch')
  })

  test('blocks a file write to main through the GitHub tools', async ($, on) => {
    world(on, FEATURE)
    on('tool.call', { tool: 'mcp__github__push_files' }, () => ({ result: {}, text: 'ok' }) as never)
    const toMain = await $.tool.call({ tool: 'mcp__github__push_files', branch: 'main', files: [] } as never)
    const toFeature = await $.tool.call({ tool: 'mcp__github__push_files', branch: 'feature/x', files: [] } as never)

    expect(toMain.deny).toContain('pushes to the default branch')
    expect(toFeature.deny).toBeUndefined()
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
  test('allows one issue create per yes, and no edit on that yes', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Create it (Recommended)')

    expect((await bash($, 'gh issue create --title "x"')).deny).toContain('issue create held')
    await ask($)
    expect((await bash($, 'gh issue create --title "x"')).deny).toBeUndefined()
    expect((await bash($, 'gh issue edit 3 --add-label bug')).deny).toContain('issue change held')
    expect((await bash($, 'gh issue create --title "y"')).deny).toContain('issue create held')
  })

  test('allows one issue change per yes whose verb names the change', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Move it (Recommended)')

    expect((await bash($, 'jira issue move WC-1 "In Progress"')).deny).toContain('issue change held')
    await ask($)
    expect((await bash($, 'jira issue move WC-1 "In Progress"')).deny).toBeUndefined()
    expect((await bash($, 'gh issue edit 3 --add-label bug')).deny).toContain('issue change held')
  })

  test('takes Post it, Update it, Close it, and Reopen it as a yes to one change each', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Post it, Update it, Close it, Reopen it')
    await ask($)

    expect((await bash($, 'gh issue comment 3 --body "x"')).deny).toBeUndefined()
    expect((await bash($, 'gh issue edit 3 --add-label bug')).deny).toBeUndefined()
    expect((await bash($, 'gh issue close 3')).deny).toBeUndefined()
    expect((await bash($, 'gh issue reopen 3')).deny).toBeUndefined()
    expect((await bash($, 'gh issue edit 3 --add-label bug')).deny).toContain('issue change held')
  })

  test('treats a picker answer with another verb as no yes to a change', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Skip it')
    await ask($)

    expect((await bash($, 'gh issue comment 3 --body "x"')).deny).toContain('issue change held')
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

  test('holds Linear issue writes and comments without a yes', async ($, on) => {
    world(on, FEATURE)

    expect((await callTool($, 'mcp__Linear__CreateIssue')).deny).toContain('issue create held')
    expect((await callTool($, 'mcp__linear__save_issue', { title: 'x' })).deny).toContain('issue create held')
    expect((await callTool($, 'mcp__linear__save_issue', { id: 'ENG-1' })).deny).toContain('issue change held')
    expect((await callTool($, 'mcp__Linear__PostComment')).deny).toContain('issue change held')
    expect((await callTool($, 'mcp__Linear__DeleteIssue')).deny).toContain('always held')
    expect((await callTool($, 'mcp__Linear__SearchEntities')).deny).toBeUndefined()
  })

  test('creates one Linear issue per yes, and holds a bulk update', async ($, on) => {
    world(on, FEATURE)
    answer(on, 'Create it, Update it')
    await ask($)

    expect((await callTool($, 'mcp__Linear__BulkUpdateIssue', { issues: [] })).deny).toContain('bulk call')
    expect((await callTool($, 'mcp__Linear__CreateIssue')).deny).toBeUndefined()
    expect((await callTool($, 'mcp__Linear__CreateIssue')).deny).toContain('issue create held')
  })

  test('holds a Jira create without a yes', async ($, on) => {
    world(on, FEATURE)
    on('tool.call', { tool: 'mcp__atlassian__createJiraIssue' }, () => ({ result: {}, text: 'ok' }) as never)

    const ran = await $.tool.call({ tool: 'mcp__atlassian__createJiraIssue', summary: 'x' } as never)
    expect(ran.deny).toContain('issue create held')
  })
})

describe('draft pane', () => {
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
