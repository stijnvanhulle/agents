# AGENTS.md

This repository distributes shared AI development workflows for Claude Code, Cursor, and Codex.

## Architecture

- `.agents/skills/` is the canonical source for skills and convention rules.
- `tools/claude/` packages Claude commands, a subagent, output styles, a session-start hook for the
  always-on convention rules, and shared skills.
- `tools/cursor/` packages Cursor commands, rules, a subagent, and shared skills.
- `tools/codex/` packages Codex prompts and shared skills.
- Root marketplace manifests expose the provider packages.
- `scripts/agentFiles.ts` checks command and rule parity, and that the three copies of the `house`
  style (Claude output style, Cursor rule, Codex skill) share one body.
- `scripts/syncPluginVersion.mjs` copies Changesets versions into plugin manifests.
- `scripts/tagRelease.mjs` creates one `agents@X.Y.Z` git tag from those versions.

`AGENT.md` symlinks to this file. The `.claude/` and `.cursor/` directories symlink to the
same content for local dogfooding.

## Commands

```bash
pnpm install
pnpm agent-files
pnpm changeset
pnpm release:version
pnpm release
```

`pnpm release` creates one `agents@X.Y.Z` git tag. It never publishes to npm.

## Changes

Run `pnpm agent-files` after changing commands or convention rules. Add a changeset for any
user-visible plugin change. The three plugin packages are a fixed group and receive the same
version.

Do not edit manifest versions by hand. Changesets updates package versions and
`scripts/syncPluginVersion.mjs` updates the manifests.

## Rules

- [jsdoc](.agents/skills/conventions/rules/jsdoc.md)
- [markdown](.agents/skills/conventions/rules/markdown.md)
- [typescript](.agents/skills/conventions/rules/typescript.md)
- [vue](.agents/skills/conventions/rules/vue.md)
- [react](.agents/skills/conventions/rules/react.md)
- [plain-language](.agents/skills/conventions/rules/plain-language.md)
- [security](.agents/skills/conventions/rules/security.md)
- [testing](.agents/skills/conventions/rules/testing.md)
- [usa-english](.agents/skills/conventions/rules/usa-english.md)
- [user-questions](.agents/skills/conventions/rules/user-questions.md)
