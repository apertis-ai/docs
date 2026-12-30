---
title: "Hermes Agent"
---

# <img src="/img/hermes-agent.svg" width="36" alt="" style="display:inline-block;vertical-align:middle;margin-right:8px" /> Hermes Agent

Hermes Agent is an open-source agent from Nous Research. It runs in the terminal, and its gateway answers in chat apps such as Telegram and Discord. It connects to Apertis as a custom endpoint.

## Installation

### macOS, Linux and WSL2

```bash
curl -fsSL https://hermesagent.com/install.sh | bash
```

### Windows

Run this in PowerShell:

```powershell
iex (irm https://hermesagent.com/install.ps1)
```

## Configuration for Apertis API

### Step 1: Set Your API Key

Create a key on the [API Keys](https://apertis.ai/setting?tab=keys) page, then export it in the shell that starts Hermes:

```bash
export APERTIS_API_KEY="your_apertis_api_key"
```

### Step 2: Edit config.yaml

Set the `model` section of `~/.hermes/config.yaml`:

```yaml
model:
  default: claude-opus-5.6
  provider: custom
  base_url: https://api.apertis.ai/v1
  key_env: APERTIS_API_KEY
```

To answer questions instead of editing the file, run `hermes model`, choose the custom endpoint, and enter the same base URL, key and model ID.

### Step 3: Start Hermes

```bash
hermes doctor
hermes
```

`hermes doctor` reports a problem in the setup before the first conversation.

## Switch Models

Inside a conversation, name another Apertis model after `custom:`

```text
/model custom:claude-sonnet-5.6
```

The change lasts for the session. Add `--global` to write it to `config.yaml`.

## Configuration Fields

| Field | Description |
|-------|-------------|
| `default` | The model ID, as shown in the [Model List](https://apertis.ai/models). |
| `provider` | `custom` sends requests to `base_url`. |
| `base_url` | The Apertis endpoint, `https://api.apertis.ai/v1`. |
| `key_env` | The name of the environment variable that holds the key, so the key is not stored in the file. |
| `context_length` | Optional. Set it when Hermes starts with a smaller context than the model has. Use a model with at least 64,000 tokens. |

## Troubleshooting

### 401 Error

- Check that `APERTIS_API_KEY` is set in the shell that started Hermes.
- Check on the [API Keys](https://apertis.ai/setting?tab=keys) page that the key is active.

### The Context Limit Is Too Small

Add `context_length` to the `model` section, with the figure from the model's page.

## Related Resources

- [Model List](https://apertis.ai/models)
- [API Keys Management](https://apertis.ai/setting?tab=keys)
- [Pi](/installation/pi) - A terminal coding agent
- [Hermes Agent documentation: providers](https://github.com/nousresearch/hermes-agent/blob/main/apps/docs/content/en/integrations/providers.md)
