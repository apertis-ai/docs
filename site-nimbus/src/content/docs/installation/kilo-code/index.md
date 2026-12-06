---
title: "Kilo Code"
description: "Connect Kilo Code, the VS Code extension with MCP support, to Apertis for code generation, debugging and project work in the editor."
---

# <img src="/img/kilo-code.svg" width="36" alt="" style="display:inline-block;vertical-align:middle;margin-right:8px" /> Kilo Code

Kilo Code is a VS Code extension enhanced by MCP (Model Context Protocol) support, enabling direct code generation, debugging, and project management within the editor.

## Features

- **Code Generation**: Generate code from natural language descriptions
- **Database Analysis**: Analyze database structures and relationships
- **SQL Optimization**: Generate and optimize SQL queries
- **Project Management**: Manage and organize project files
- **Refactoring**: Improve code quality and structure
- **Documentation**: Create documentation for your codebase

## Installation

### Step 1: Install Extension

1. Launch VS Code
2. Open the Extensions Marketplace (left sidebar)
3. Search for "Kilo Code"
4. Click **Install**
5. Trust the developer when prompted

### Step 2: Configure API Key

After installation, select **"Use your own API key"** option to configure custom API settings.

## Configure Apertis API

### API Provider Setup

1. Open Kilo Code settings
2. Select **OpenAI Compatible** as the API Provider
3. Enter the Base URL: `https://api.apertis.ai/v1`
4. Enter your API Key (obtain from [Apertis Dashboard](https://apertis.ai/setting?tab=keys))
5. Select a model from the [Model List](https://apertis.ai/models)

### Configuration Summary

| Setting | Value |
|---------|-------|
| API Provider | OpenAI Compatible |
| Base URL | `https://api.apertis.ai/v1` |
| API Key | Your Apertis API key |
| Model | See model list below |

### Available Models

| Model | Name to Enter |
|-------|---------------|
| Claude Sonnet 4.6 | `claude-sonnet-4-6` |
| Claude Haiku 4.5 | `claude-haiku-4-5` |
| GPT-5.5 | `gpt-5.5` |
| GPT-5.4 mini | `gpt-5.4-mini` |
| Gemini 3.5 Flash | `gemini-3.5-flash` |

## Open models

In Kilo Code, open **Settings** (gear icon), go to the **Providers** tab, scroll to the bottom and click **Custom provider**. Fill in the dialog with these values:

```text
Provider ID:   apertis
Display name:  Apertis
Provider API:  OpenAI Compatible
Base URL:      https://api.apertis.ai/v1
API key:       <your Apertis API key>
Models:        glm-5.1
```

Get the key from the [API Keys](https://apertis.ai/setting?tab=keys) page. Click **Submit**; the provider's models then appear in the model picker.

To add more models, edit the provider and add any of these IDs under **Models**:

| Model ID | Developer |
|----------|-----------|
| `glm-5.1` | Z.AI (GLM) |
| `kimi-k2.6` | Moonshot AI (Kimi) |
| `deepseek-v3.2` | DeepSeek |
| `minimax-m2.5` | MiniMax |
| `qwen3-coder-next` | Alibaba (Qwen) |

These IDs were checked against the public model catalog on 2026-11-25. The developers of these model families publish their weights. For the current list, see the [Model List](https://apertis.ai/models).

## Capabilities

Once configured, Kilo Code can assist with:

- **Database Structure Analysis**: Understand and document database schemas
- **Statistical Calculations**: Perform data analysis and calculations
- **SQL Query Generation**: Create optimized SQL queries
- **Code Generation**: Generate code based on requirements
- **Project Analysis**: Analyze and document project structure
- **Refactoring**: Suggest and implement code improvements

## MCP Integration

Kilo Code supports MCP (Model Context Protocol) for enhanced functionality:

- **Vision Server**: Analyze images and visual content
- **Web Search Server**: Search the web for information
- **Web Reader Server**: Extract content from web pages

## Troubleshooting

### Connection Issues

- Verify your API key at [Apertis Dashboard](https://apertis.ai/setting?tab=keys)
- Ensure the Base URL is `https://api.apertis.ai/v1`
- Check that the model name matches the [Model List](https://apertis.ai/models) exactly

### Extension Not Working

- Restart VS Code after configuration changes
- Check the Output panel for error messages
- Ensure you selected "Use your own API key" option

## Related Resources

- [Model List](https://apertis.ai/models)
- [API Keys Management](https://apertis.ai/setting?tab=keys)
- [Roo Code Extension](/installation/roocode) - Alternative VS Code AI assistant
- [Cline Extension](/installation/cline) - Another VS Code AI coding tool
