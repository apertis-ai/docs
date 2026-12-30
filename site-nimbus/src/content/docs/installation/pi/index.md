---
title: "Pi"
---

# <img src="/img/pi.svg" width="36" alt="" style="display:inline-block;vertical-align:middle;margin-right:8px" /> Pi

Pi is an open-source coding agent for the terminal. It reads custom providers from one file, `models.json`, so it can call any Apertis model with your Apertis API key.

## Installation

### macOS and Linux

```bash
curl -fsSL https://pi.dev/install.sh | sh
```

### Windows

```powershell
powershell -c "irm https://pi.dev/install.ps1 | iex"
```

### npm

Needs Node.js 22.19 or newer.

```bash
npm install -g --ignore-scripts @earendil-works/pi-coding-agent
```

## Configuration for Apertis API

### Step 1: Set Your API Key

Create a key on the [API Keys](https://apertis.ai/setting?tab=keys) page, then export it in the shell that starts Pi:

```bash
export APERTIS_API_KEY="your_apertis_api_key"
```

### Step 2: Add Apertis to models.json

Create or edit `~/.pi/agent/models.json`:

```json
{
  "$schema": "https://pi.dev/schemas/models.schema.json",
  "providers": {
    "apertis": {
      "name": "Apertis",
      "baseUrl": "https://api.apertis.ai/v1",
      "api": "openai-completions",
      "apiKey": "$APERTIS_API_KEY",
      "models": [
        {
          "id": "claude-opus-5.6",
          "name": "Claude Opus 5.6",
          "input": ["text", "image"]
        },
        {
          "id": "claude-sonnet-5.6",
          "name": "Claude Sonnet 5.6",
          "input": ["text", "image"]
        },
        {
          "id": "gpt-6-sol",
          "name": "GPT-6 Sol",
          "input": ["text", "image"]
        }
      ]
    }
  }
}
```

If the file already has a `providers` entry, add `apertis` inside it instead of adding a second one.

### Step 3: Start Pi with an Apertis Model

```bash
pi --model apertis/claude-opus-5.6
```

Inside Pi, `/model` lists the models of the file and switches between them. Pi reads the file again each time `/model` opens, so a new entry needs no restart.

## Configuration Fields

| Field | Description |
|-------|-------------|
| `baseUrl` | The Apertis endpoint, `https://api.apertis.ai/v1`. |
| `api` | The API format. `openai-completions` is the Chat Completions format. |
| `apiKey` | `$APERTIS_API_KEY` reads the key from your environment, so it is not stored in the file. |
| `models[].id` | The model ID, as shown in the [Model List](https://apertis.ai/models). |
| `models[].input` | Add `image` for a model that reads images. The default is text only. |
| `models[].contextWindow` | Pi assumes 128,000 tokens. Set the figure from the model's page to use a larger window. |
| `models[].maxTokens` | Pi assumes 16,384 output tokens. |

## Troubleshooting

### The Model Is Not in the List

- Run `pi --list-models apertis`. If it lists nothing, check that the file is valid JSON and is saved at `~/.pi/agent/models.json`.
- Check that the model ID matches the [Model List](https://apertis.ai/models) exactly.

### 401 Error

- Check that `APERTIS_API_KEY` is set in the shell that started Pi.
- Check on the [API Keys](https://apertis.ai/setting?tab=keys) page that the key is active.

## Related Resources

- [Model List](https://apertis.ai/models)
- [API Keys Management](https://apertis.ai/setting?tab=keys)
- [OpenCode](/installation/opencode) - Another terminal AI coding agent
- [Pi documentation: models](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/models.md)
