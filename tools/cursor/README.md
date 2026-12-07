# Cursor plugin

The `agents` plugin provides shared skills, rules, and the `gate` subagent.

## Install

```bash
agent plugin marketplace add https://github.com/stijnvanhulle/agents
```

Then install `agents` with `/plugin` in Cursor CLI, or through Settings, Customize, Marketplaces
in the editor.

## Included

- Slash entries for the skills, such as `/branch`, `/changeset`, `/issue`,
  `/brain-note [owner/repo] [idea]`, and `/gate open`
- Shared skills and file-scoped convention rules
- `gate` subagent
- `house` reply style, an always-on rule (the same text as the Claude output style)

The plugin's `skills` directory links to the canonical `.agents/skills/` directory. If a client
copies only `tools/cursor/` and leaves that link unresolved, clone the full repository into
Cursor's local plugin directory:

```bash
git clone https://github.com/stijnvanhulle/agents.git ~/.cursor/plugins/local/agents
```
