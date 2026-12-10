# Subagent (built-in)

The `subagent` tool delegates tasks to specialized agents. Each invocation runs in a separate `pi`
process, so the delegated work has its own context window.

Joi loads the extension by default as `builtin:subagent`. Disable it with `-builtin:subagent` in the
`extensions` setting or with `--no-extensions`. An extension that registers its own `subagent` tool
replaces the built-in one.

## Tool modes

| Mode | Parameters | Description |
|------|------------|-------------|
| Single | `{ agent, task }` | One agent, one task |
| Parallel | `{ tasks: [...] }` | Up to 8 agents, 4 running at once |
| Chain | `{ chain: [...] }` | Sequential steps; `{previous}` is replaced with the prior output |

`agentScope` selects the agent directories: `"user"` (default) reads the agent directory, `"project"`
and `"both"` also read `.pi/agents` from the task's working directory. `cwd` sets the child's working
directory.

## Agents

Built-in agents are always available. A user or project agent file with the same name overrides one.

| Agent | Purpose | Tools |
|-------|---------|-------|
| `scout` | Fast codebase recon, returns compressed context | read, grep, find, ls, bash |
| `planner` | Implementation plans | read, grep, find, ls |
| `reviewer` | Code review | read, grep, find, ls, bash |
| `worker` | General-purpose | all default tools |

Built-in agents pin no model: the child inherits the dispatching session's model and thinking level.
User agents live in `<agent dir>/agents/*.md`, project agents in `.pi/agents/*.md`:

```markdown
---
name: my-agent
description: What this agent does
tools: read, grep, find, ls
model: some-model
---

System prompt for the agent goes here.
```

## Workflow commands

| Command | Flow |
|---------|------|
| `/implement <query>` | scout → planner → worker |
| `/scout-and-plan <query>` | scout → planner |
| `/implement-and-review <query>` | worker → reviewer → worker |

## Security

Project agents are repo-controlled prompts that can instruct the model to read files or run commands.
The tool asks for confirmation before running one, unless the session's project is trusted and the
agent comes from that project's `.pi/agents`. Agents from another task `cwd` always require
confirmation. `confirmProjectAgents: false` turns the confirmation off.

## Limitations

- Collapsed output shows the last 10 items; expand to see all.
- Single and chain output is capped at 50 KB / 2,000 lines; each parallel task has its own 50 KB budget.
- Child usage is shown in the tool details but is not added to the calling session's usage totals.
- A child is a full `pi` process: it loads the same extensions and settings as the parent.
