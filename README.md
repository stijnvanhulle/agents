# Agents

Shared skills, rules, subagents, and output styles for Claude Code, Cursor, and Codex.

The three integrations use `.agents/skills/` as their canonical skill source. Provider-specific
adapters live under `tools/`.

## Install

### Claude Code

```bash
claude plugin marketplace add stijnvanhulle/agents
claude plugin install agents@stijnvanhulle
```

### Cursor

```bash
agent plugin marketplace add https://github.com/stijnvanhulle/agents
```

Then install `agents` with `/plugin` in Cursor CLI, or through Settings, Customize, Marketplaces
in the editor.

### Codex

```bash
codex plugin marketplace add stijnvanhulle/agents
```

Then run `codex`, enter `/plugins`, and install `agents`.

Restart the client or begin a new session after installation.

## Included

- Skills for GitHub and GitLab access, issue handling, branches, changesets, changelogs, pull request and merge request review and opening,
  daily notes, documentation, JSDoc, prose cleanup, code cleanup, tech debt audits, and separate sessions
  for independent tasks.
- Shared TypeScript, testing, security, markdown, and language conventions.
- Slash entries for the skills in Claude Code and Cursor, such as `/branch`, `/changeset`, `/issue`,
  `/brain-note`, and `/create-pr`.
- A `gate` subagent for Claude Code and Cursor.
- A `house` reply style: an output style in Claude Code, an always-on rule in Cursor, and a skill
  in Codex.

See the provider guides for details:

- [Claude Code](tools/claude/README.md)
- [Cursor](tools/cursor/README.md)
- [Codex](tools/codex/README.md)

## Development

```bash
pnpm install
pnpm agent-files
pnpm changeset
```

`pnpm agent-files` checks that the Cursor rules and the `house` style match their canonical
sources, and that every skill has the shared shape.

## Releases

Changesets versions the three private plugin packages as one fixed group. Merging the generated
Version Packages PR creates one GitHub Release titled `vX.Y.Z`, tagged `agents@X.Y.Z`. Nothing is
published to npm.

## License

[MIT](LICENSE) © Stijn Van Hulle
