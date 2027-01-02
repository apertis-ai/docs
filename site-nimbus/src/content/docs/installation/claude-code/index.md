---
title: "Claude Code"
description: "Connect Claude Code to Apertis with ANTHROPIC_BASE_URL, then pick a Claude or open-weight model ID. Setup steps, model IDs and checks."
---

# <img src="/img/claude-code.svg" width="36" alt="" style="display:inline-block;vertical-align:middle;margin-right:8px" /> Claude Code

Claude Code is an agentic terminal tool that understands codebases and accelerates development by automating routine tasks, analyzing complex code, and managing git workflows through natural language commands.

**Can I use non-Anthropic models in Claude Code?**

Yes. Claude Code can use open-weight models and other models through Apertis by sending requests in the Anthropic Messages format. Set ANTHROPIC_BASE_URL to https://api.apertis.ai, set ANTHROPIC_AUTH_TOKEN to your Apertis API key, and choose a current model from the [Apertis model catalog](https://apertis.ai/models). See [Open models](https://docs.apertis.ai/installation/claude-code/#open-models) for the configuration and limitations. To review subscription options, see [Apertis Coding Plans](https://apertis.ai/subscribe).

## Prerequisites

- Node.js 18 or newer installed on your system (for npm installation)
- An Apertis API Key (obtain from [Apertis Dashboard](https://apertis.ai/setting?tab=keys))

## Installation

### Native Installer (Recommended)

**macOS / Linux / WSL:**

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

**Windows PowerShell:**

```powershell
irm https://claude.ai/install.ps1 | iex
```

### npm Installation

Alternatively, install via npm with Node.js 18+:

```bash
npm install -g @anthropic-ai/claude-code
```

## Configuration

Configure Claude Code to connect to Apertis API using the switch script below. You only need to modify **two values**: your API key and your preferred default model.

### Setup

Create a file named `ccswitch.sh` in your home directory (or any location you prefer):

```bash
#!/usr/bin/env bash

# ─── User Configuration ────────────────────────────────────────
# Replace the values below with your own credentials and preferences.

APERTIS_BASE_URL="https://api.apertis.ai"
APERTIS_AUTH_TOKEN="your_apertis_api_key"      # ← Your API key from https://apertis.ai/setting?tab=keys
DEFAULT_MODEL="claude-opus-5.6"                # ← Default model when using --apertis

# ─── Script Logic (no changes needed below) ────────────────────

usage() {
  cat <<EOF
Usage:
  ccs --apertis          Switch to Apertis API (uses DEFAULT_MODEL)
  ccs --cc               Revert to default Anthropic endpoint
  ccs --model <model-id> Switch to Apertis with a specific model
EOF
}

export_apertis() {
  local model="$1"

  export ANTHROPIC_BASE_URL="$APERTIS_BASE_URL"
  export ANTHROPIC_AUTH_TOKEN="$APERTIS_AUTH_TOKEN"
  export ANTHROPIC_MODEL="$model"

  echo "✅ Apertis enabled"
  echo "   MODEL=$ANTHROPIC_MODEL"
}

unset_all() {
  unset ANTHROPIC_BASE_URL
  unset ANTHROPIC_AUTH_TOKEN
  unset ANTHROPIC_MODEL

  echo "🧹 Anthropic env unset — reverted to defaults"
}

if [[ $# -eq 0 ]]; then
  usage
  return 1
fi

case "$1" in
  --apertis)
    export_apertis "$DEFAULT_MODEL"
    ;;
  --cc)
    unset_all
    ;;
  --model)
    if [[ -z "$2" ]]; then
      echo "❌ Missing model id"
      usage
      return 1
    fi
    export_apertis "$2"
    ;;
  *)
    usage
    return 1
    ;;
esac
```

### Activate the Script

Add the following alias to your shell profile (`~/.bashrc` or `~/.zshrc`):

```bash
alias ccs="source ~/ccswitch.sh"
```

Then reload your shell:

```bash
source ~/.zshrc  # or source ~/.bashrc
```

<aside class="admonition admonition-warning">
<p class="admonition-title">Source, not Execute</p>

This script **must** be sourced (via `source` or the `ccs` alias), not executed directly (`bash ccswitch.sh`). Direct execution runs in a subprocess, and the exported environment variables will not persist in your current terminal session.

</aside>

### Commands

| Command | Description |
|---------|-------------|
| `ccs --apertis` | Switch to Apertis API using the `DEFAULT_MODEL` defined in the script |
| `ccs --cc` | Unset all Apertis environment variables, reverting to the default Anthropic endpoint |
| `ccs --model <model-id>` | Switch to Apertis API with a specific model ID |

### Configuration Variables

Edit the top of `ccswitch.sh` to match your credentials:

| Variable | Description | Example |
|----------|-------------|---------|
| `APERTIS_BASE_URL` | Apertis API endpoint. Typically no change needed. | `https://api.apertis.ai` |
| `APERTIS_AUTH_TOKEN` | Your personal API key from [Apertis Dashboard](https://apertis.ai/setting?tab=keys). | `sk-xxxx...` |
| `DEFAULT_MODEL` | The model used when running `ccs --apertis` without specifying a model. | `claude-opus-5.6` |

### Available Model IDs

When using `ccs --model`, pass the model ID as the [Model List](https://apertis.ai/models) shows it, for Claude models and for all others.

**Claude Models:**

| Model ID | Description |
|----------|-------------|
| `claude-opus-5.6` | Claude Opus 5.6 — for the hardest tasks |
| `claude-sonnet-5.6` | Claude Sonnet 5.6 — balanced speed and capability |
| `claude-haiku-4.5` | Claude Haiku 4.5 — fastest, ideal for simple tasks |

For more Claude models, see the [Claude Models page](https://apertis.ai/models).

**Other Models:**

```bash
ccs --model gpt-6-sol
ccs --model gemini-3.1-pro-preview
# and more...
```

For the full list of available model IDs, check the [Model List](https://apertis.ai/models).

### Example Usage

```bash
# Switch to Apertis with the default model
ccs --apertis
# ✅ Apertis enabled
#    MODEL=claude-opus-5.6

# Switch to a specific model
ccs --model claude-sonnet-5.6
# ✅ Apertis enabled
#    MODEL=claude-sonnet-5.6

# Revert to default Anthropic endpoint
ccs --cc
# 🧹 Anthropic env unset — reverted to defaults
```

## Launch and Verify

Navigate to your project directory and start Claude Code:

```bash
cd your-project-directory
claude
```

Grant file access permissions when prompted.

### Verify Connection

Run the status command inside Claude Code to verify your configuration:

```
/status
```

You should see output similar to:

```
Auth token: ANTHROPIC_AUTH_TOKEN
Anthropic base URL: https://api.apertis.ai
```

## Model Configuration

### Coding Model IDs

Claude Code and other coding tools use the same model IDs as the API, for example `claude-opus-5.6`.

<aside class="admonition admonition-warning">
<p class="admonition-title">Retired model IDs</p>

Claude model IDs with the `code:` prefix or the `-thinking` suffix no longer work. A request with one of them returns a 404 error, or a 403 error with a subscription key. Remove the prefix and the suffix from your configuration. A tool turns on thinking with the `thinking` parameter of the request, not with the model ID.

</aside>

### Selecting Models in Claude Code

You can also switch models directly inside Claude Code using the `/model` command:

```
/model
```

Your configured model ID will appear in the list. Select it to start using a different model.

For the latest available models, check the [Model List](https://apertis.ai/models).

## Open models

Claude Code can run on open-weight models through Apertis. Claude Code sends its requests in the Anthropic Messages format to `https://api.apertis.ai`; for a model that is not a Claude model, Apertis converts the request to the OpenAI Chat Completions format for the model's provider and converts the response back.

<aside class="admonition admonition-note">
<p class="admonition-title">Not an Anthropic-supported setup</p>

Anthropic's Claude Code documentation states that Anthropic does not support routing Claude Code to non-Claude models through a gateway. This conversion is done by Apertis.

</aside>

Copy this block into your terminal, replace the key with yours from the [API Keys](https://apertis.ai/setting?tab=keys) page, and start Claude Code:

```bash
export ANTHROPIC_BASE_URL="https://api.apertis.ai"
export ANTHROPIC_AUTH_TOKEN="<your Apertis API key>"
export ANTHROPIC_MODEL="glm-5.1"
export ANTHROPIC_DEFAULT_OPUS_MODEL="glm-5.1"
export ANTHROPIC_DEFAULT_SONNET_MODEL="glm-5.1"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="glm-5.1"
claude
```

`ANTHROPIC_DEFAULT_HAIKU_MODEL` sets the model for Claude Code's background work, so every role in the session uses an open model. The variables apply to the terminal that exports them. To go back, open a new terminal or unset them.

To use another model, change the value in all four model variables to one of these IDs:

| Model ID | Developer |
|----------|-----------|
| `glm-5.1` | Z.AI (GLM) |
| `kimi-k2.6` | Moonshot AI (Kimi) |
| `deepseek-v3.2` | DeepSeek |
| `minimax-m2.5` | MiniMax |
| `qwen3-coder-next` | Alibaba (Qwen) |

These IDs were checked against the public model catalog on 2026-11-25. The developers of these model families publish their weights. For the current list, see the [Model List](https://apertis.ai/models).

## Troubleshooting

### Configuration Not Taking Effect

- **Close all Claude Code windows** and open a new terminal
- Run `ccs --apertis` again to re-export environment variables
- Then run `claude` to start with new settings

### Verify Configuration

Inside Claude Code, run `/status` to verify the API endpoint:

```
Auth token: ANTHROPIC_AUTH_TOKEN
Anthropic base URL: https://api.apertis.ai
```

### Connection Issues

If you encounter connection errors:

1. Verify your API key is correct at [Apertis Dashboard](https://apertis.ai/setting?tab=keys)
2. Ensure `APERTIS_BASE_URL` in `ccswitch.sh` is `https://api.apertis.ai`
3. Check your network connection and firewall settings

### Tool Use Failures

If Claude Code fails to execute file operations or commands:

- Ensure your selected model supports tool use capabilities
- All Claude models available through Apertis support tool use
- Check that you have granted the necessary file access permissions

## Features

Claude Code provides powerful capabilities including:

- **Code Understanding**: Analyzes your entire codebase context
- **Automated Refactoring**: Helps refactor and improve code quality
- **Git Workflow**: Manages commits, branches, and pull requests
- **Bug Fixing**: Identifies and helps fix issues in your code
- **Documentation**: Generates documentation and comments
- **Testing**: Helps write and run tests

## Related Resources

- [Apertis API Documentation](https://docs.apertis.ai)
- [Model List](https://apertis.ai/models)
- [API Keys Management](https://apertis.ai/setting?tab=keys)
- [Claude Code Official Documentation](https://docs.anthropic.com/en/docs/claude-code/configuration)
