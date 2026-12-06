---
title: "One-line setup"
description: "Set up Apertis for Claude Code, Codex and Cursor with one command: save your API key, export it to new terminals, install the apertis CLI and the Apertis skills."
---

# One-line setup

One command sets up Apertis on your machine for the coding agents you already use:

```bash
npx -y @apertis/cli@latest init
```

`init` asks for your API key and checks it against the API. Then it does four things:

1. Saves the key to `~/.apertis/config.json` and `~/.apertis/env`. Only your user can read either file (mode `0600`).
2. Adds two lines to your shell startup file, `~/.zshrc` or `~/.bashrc`, that load `~/.apertis/env`. Any agent you start from a new terminal then sees `APERTIS_API_KEY`. `init` asks before it edits the file.
3. Installs the `apertis` command globally with `npm install -g @apertis/cli`.
4. Installs the [Apertis skills](https://github.com/apertis-ai/apertis-skills) for each coding agent it finds on your machine: Claude Code, Codex and Cursor.

When it finishes, `init` prints one line per step: `done`, `skipped` or `failed`. If a step failed, the line shows the command to run yourself, and `init` exits with a non-zero status.

## Prerequisites

- Node.js 18 or later, which provides `npx`
- An Apertis API key, from the [Apertis Dashboard](https://apertis.ai/setting?tab=keys)
- macOS or Linux, with zsh or bash as your shell

## Run it

```bash
npx -y @apertis/cli@latest init
```

Paste your key when `init` asks for it. The key is not shown as you type. If `APERTIS_API_KEY` is already set in your shell, `init` uses that value and does not ask.

Then open a new terminal so it loads the shell lines, and start your agent as usual.

### How the key is handled

- `init` never prints the key. Its output shows only the last four characters, as `sk-…abcd`.
- `init` never puts the key on another program's command line, so it does not appear in process listings.
- The programs `init` starts (npm and the skills installer) run without the key in their environment.
- The skills installer runs with telemetry turned off (`DISABLE_TELEMETRY=1`).

## Options

| Flag | What it does |
|------|--------------|
| `-y, --yes` | Answers yes to every prompt. |
| `--agent <ids>` | Installs skills for these agents only, as a comma-separated list: `claude-code`, `codex`, `cursor`. |
| `--skip-cli` | Does not install the `apertis` command globally. |
| `--skip-skills` | Does not install the skills. |
| `--no-verify` | Does not check the key against the API. |
| `--dry-run` | Prints what `init` would do and changes nothing. |

For example, to preview the setup for Claude Code only:

```bash
npx -y @apertis/cli@latest init --agent claude-code --dry-run
```

## Verify the setup

In a new terminal:

```bash
# 1. The shell exports the key
test -n "$APERTIS_API_KEY" && echo "key loaded"

# 2. The CLI is installed and the key works
apertis usage
```

`apertis usage` prints your key's usage and spend. Next, start Claude Code, Codex or Cursor and ask it to use Apertis. The Apertis skills tell the agent how to call the API.

## Undo

`apertis uninstall` removes what `init` added: the skills, the two shell lines and `~/.apertis`. It asks before it removes anything.

```bash
apertis uninstall
npm uninstall -g @apertis/cli
```

If you had a `~/.apertis/config.json` with other settings before you ran `init`, `uninstall` removes only the key and keeps those settings.

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `APERTIS_API_KEY` is empty in a new terminal | Check that your shell is zsh or bash and that `init` reported `env: done`. On macOS with bash, `init` edits `~/.bash_profile` (or the `~/.bash_login` or `~/.profile` you already have). |
| `cli: failed` | The global npm install usually needs administrator rights here. Fix the npm prefix as described in npm's [permissions guide](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally), then run `npm install -g @apertis/cli`. |
| `skills: failed` | Run the command `init` printed, or run `init` again with `--skip-cli`. |
| `key: failed ... was not accepted` | Copy the key again from the [Dashboard](https://apertis.ai/setting?tab=keys). |

## Related resources

- [@apertis/cli reference](/api/sdks/cli): the `usage`, `models` and `benchmark` commands
- [Claude Code](/installation/claude-code), [OpenAI Codex CLI](/installation/codex) and [Cursor](/installation/cursor): set each agent up by hand
