/**
 * Verifies the agent files that cannot be symlinks.
 *
 * Claude shares commands through symlinks. Cursor needs commands and rules in its own format, so
 * those copies are checked for parity rather than shared. Every skill is checked for one shape.
 *
 * Run with no arguments, which is what CI does.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const skills = '.agents/skills'
const rules = `${skills}/conventions/rules`
const mirrors = 'tools/cursor/rules'

const commandDirs = ['tools/claude/commands', 'tools/cursor/commands']

/**
 * The house reply style ships as a Claude output style, a Cursor rule, and a skill for Codex.
 */
const houseCopies = ['tools/claude/output-styles/house.md', 'tools/cursor/rules/house.mdc', `${skills}/house/SKILL.md`]

/**
 * The frontmatter keys a shared skill may set. Clients ignore keys they do not know, so each key
 * here is a feature of one client that costs the others nothing.
 */
const skillKeys = new Set(['name', 'description', 'argument-hint', 'user-invocable', 'allowed-tools'])

/**
 * `house` is a reply style and has no task, so it has no input, steps, or output. `gate` has two
 * modes, so its steps are not one numbered list.
 */
const styleSkills = new Set(['house'])
const unnumberedSkills = new Set(['gate'])

const skillLineLimit = 500
const referenceLineLimit = 100

/**
 * Codex lists every skill description inside 8,000 characters, and a skill past the budget loses
 * its description, so the total stays well under it.
 */
const descriptionBudget = 6_000

const read = (...parts: Array<string>) => readFileSync(join(root, ...parts), 'utf8')

const namesIn = (dir: string, extension: string) =>
  readdirSync(join(root, dir))
    .filter((file) => file.endsWith(extension))
    .map((file) => file.slice(0, -extension.length))
    .sort()

const stripFrontmatter = (source: string) => source.replace(/^---\n[\s\S]*?\n---\n/, '').trim()

const frontmatter = (source: string) => source.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? ''

/**
 * The globs a rule is scoped to, from either spelling: a `paths:` list in the rule or a
 * `globs:` comma list in the Cursor mirror. Empty means the rule applies to every request.
 */
const scopeOf = (source: string) => {
  const front = frontmatter(source)

  if (/^alwaysApply: true$/m.test(front)) {
    return []
  }

  const listed = [...front.matchAll(/^\s*-\s*"(.+)"$/gm)].map((match) => match[1])
  const inline = front.match(/^globs:\s*(.+)$/m)?.[1].split(',') ?? []

  return [...listed, ...inline].map((glob) => glob.trim()).filter(Boolean).sort()
}

/**
 * Every agent has to expose the same command names. Bodies differ by client and are not compared.
 */
const checkCommands = () => {
  const [canonical, ...rest] = commandDirs
  const expected = namesIn(canonical, '.md')

  const parity = rest.flatMap((dir) => {
    const actual = namesIn(dir, '.md')

    return [
      ...expected.filter((name) => !actual.includes(name)).map((name) => `${dir} is missing ${name}`),
      ...actual.filter((name) => !expected.includes(name)).map((name) => `${dir}/${name} matches no command`),
    ]
  })

  return parity
}

/**
 * Cursor keeps copies of the rules, so both the body and the scope have to match.
 */
const checkRules = () => {
  const expected = namesIn(rules, '.md')
  const actual = namesIn(mirrors, '.mdc').filter((name) => name !== 'house')

  return [
    ...actual.filter((name) => !expected.includes(name)).map((name) => `${mirrors}/${name}.mdc mirrors no rule`),
    ...expected.flatMap((name) => {
      if (!actual.includes(name)) {
        return [`${mirrors} is missing the ${name} rule`]
      }

      const rule = read(rules, `${name}.md`)
      const mirror = read(mirrors, `${name}.mdc`)

      return [
        stripFrontmatter(mirror) === stripFrontmatter(rule) ? '' : `${mirrors}/${name}.mdc has drifted from the rule it mirrors`,
        scopeOf(mirror).join() === scopeOf(rule).join() ? '' : `${mirrors}/${name}.mdc is scoped differently from the rule`,
      ].filter(Boolean)
    }),
  ]
}

/**
 * Every copy of the house style has to carry the same body.
 */
const checkHouse = () => {
  const [canonical, ...rest] = houseCopies
  const expected = stripFrontmatter(read(canonical))

  return rest.filter((path) => stripFrontmatter(read(path)) !== expected).map((path) => `${path} has drifted from ${canonical}`)
}

/**
 * Every skill has one shape, so a person or an agent finds the same parts in the same place: a
 * valid name and description, a title, an `Input:` line, numbered steps, and `## Output` last.
 * Links resolve, and a long reference starts with its contents.
 */
const checkSkills = () => {
  const problems: Array<string> = []
  let descriptionLength = 0

  const names = readdirSync(join(root, skills), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()

  for (const name of names) {
    const file = `${skills}/${name}/SKILL.md`
    const source = read(file)
    const body = stripFrontmatter(source)
    const fields = Object.fromEntries([...frontmatter(source).matchAll(/^([\w-]+):[ \t]*(.*)$/gm)].map(([, key, value]) => [key, value]))
    const prose = body.replace(/^(`{3,}|~{3,}).*\n[\s\S]*?^\1[ \t]*$/gm, '')
    const headings = [...prose.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading)
    const steps = headings.filter((heading) => heading !== 'Output')
    const fail = (message: string) => problems.push(`${file}: ${message}`)

    for (const key of Object.keys(fields).filter((key) => !skillKeys.has(key))) {
      fail(`has the frontmatter key ${key}, which shared skills do not use`)
    }

    if (fields.name !== name || !/^[a-z0-9-]{1,64}$/.test(name) || /claude|anthropic/.test(name)) {
      fail('needs a name that matches its folder, in lowercase letters, digits, and hyphens, up to 64 characters')
    }

    const description = fields.description ?? ''
    descriptionLength += description.length

    if (description.length === 0 || description.length > 1_024) {
      fail('needs a description of 1 to 1,024 characters')
    }

    if (!/^[A-Z][a-z]+s /.test(description) || !/\b(?:Use|Skip)\b/.test(description)) {
      fail('needs a description in third person that says what the skill does and when to use it')
    }

    if (source.split('\n').length > skillLineLimit) {
      fail(`is over ${skillLineLimit} lines, so move detail into references/`)
    }

    for (const [, href] of prose.replace(/`[^`\n]*`/g, '').matchAll(/\]\(([^)\s]+)\)/g)) {
      if (!/^(?:https?:|mailto:|#)/.test(href) && !existsSync(join(root, skills, name, href.split('#')[0]))) {
        fail(`links to ${href}, which does not exist`)
      }
    }

    const references = existsSync(join(root, skills, name, 'references')) ? readdirSync(join(root, skills, name, 'references')) : []

    for (const reference of references) {
      const text = read(skills, name, 'references', reference)

      if (text.split('\n').length > referenceLineLimit && !/^Contents: /m.test(text.split('\n').slice(0, 5).join('\n'))) {
        fail(`references/${reference} is over ${referenceLineLimit} lines and needs a Contents line under its title`)
      }
    }

    if (styleSkills.has(name)) {
      continue
    }

    if (!body.trimStart().startsWith('# ')) {
      fail('needs a # title first')
    }

    if (!/^Input: .+$/m.test(prose.split(/^## /m)[0])) {
      fail('needs an Input: line above its first step, or `Input: none`')
    }

    if (headings.at(-1) !== 'Output') {
      fail('needs ## Output as its last section')
    }

    if (!unnumberedSkills.has(name) && !steps.every((step, index) => step.startsWith(`${index + 1}. `))) {
      fail('needs its steps numbered in order as ## 1. Step')
    }
  }

  if (descriptionLength > descriptionBudget) {
    problems.push(`${skills}: skill descriptions total ${descriptionLength.toLocaleString('en-US')} characters, over ${descriptionBudget.toLocaleString('en-US')}`)
  }

  return problems
}

const problems = [...checkCommands(), ...checkRules(), ...checkHouse(), ...checkSkills()]

if (problems.length > 0) {
  console.error(problems.map((problem) => `- ${problem}`).join('\n'))
  process.exit(1)
}

console.log(`agent files in sync (${commandDirs.length} command sets, ${readdirSync(join(root, skills)).length} skills)`)
