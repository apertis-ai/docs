---
title: "Cursor IDE"
description: "Use Apertis models in Cursor IDE: set your API key, enable models, resolve model ID conflicts and use open models."
---

# <img src="/img/cursor.svg" width="36" alt="" style="display:inline-block;vertical-align:middle;margin-right:8px" /> Cursor IDE

## Using Apertis Models

### Setting Up API Key

You can integrate **Apertis** into **Cursor** to use its models.

1. Open Cursor Settings and navigate to the **Models** section from the sidebar.

![Cursor Settings Sidebar](/assets/images/cursor_settings_sidebar-1b7a8d9381395aae.png)

2. Scroll down to the **API Keys** section. In the **OpenAI API Key** field, enter your Apertis API Key. Enable the **Override OpenAI Base URL** toggle and enter the following URL:

```
https://api.apertis.ai/v1
```

![API Keys Configuration](/assets/images/cursor_api_keys-68ed3570c2260dd0.png)

### Enabling Models

After configuring the API Key, enable the models you want to use by toggling them on in the Models list. The available models through Apertis include:

- **Sonnet 4.6** — Claude Sonnet 4.6
- **Opus 4.8** — Claude Opus 4.8
- **GPT-5.3 Codex** — OpenAI GPT-5.3 Codex
- **GPT-5.4** — OpenAI GPT-5.4

![Models List](/assets/images/cursor_models_list-4b7c63e1113f4651.png)

For the full list of supported models, refer to the [Model Support List](https://apertis.ai/models).

<aside class="admonition admonition-tip">
<p class="admonition-title">Subscription Plans</p>

If you are using an Apertis **Subscription Plan**, the models included in your plan are pre-configured. You can view and manage your subscription-supported models at [Apertis Settings → Models](https://apertis.ai/setting?tab=models).

</aside>

Once enabled, the models will be available in the chat and composer interfaces.

### Model ID Conflicts

Some model IDs (e.g., `gpt-5.4`) may conflict with Cursor's built-in model routing, causing requests to bypass Apertis entirely.

**Solution:** Add the `apertis/` prefix to the model ID.

| Original | Cursor IDE Version |
|----------|-------------------|
| `gpt-5.4` | `apertis/gpt-5.4` |
| `claude-sonnet-4-6` | `apertis/claude-sonnet-4-6` |
| `code:claude-sonnet-4-6` | `apertis/code:claude-sonnet-4-6` |
| `gpt-5.4:web` | `apertis/gpt-5.4:web` |

The `apertis/` prefix is automatically stripped at the API layer — billing, logs, and credits are unaffected.

You can find the Cursor-compatible model ID for each model on its detail page at [apertis.ai/models](https://apertis.ai/models).

<aside class="admonition admonition-note">
<p class="admonition-title">Note</p>

The `apertis/` prefix is only needed when you encounter model conflicts in Cursor IDE. Other tools (Claude Code, Kilo Code, etc.) can use the original model ID directly.

</aside>

## Open models

1. Open **Cursor Settings** and go to **Models**.
2. Paste your Apertis key from the [API Keys](https://apertis.ai/setting?tab=keys) page into the **OpenAI API Key** field.
3. Enable **Override OpenAI Base URL** and set it to:

```
https://api.apertis.ai/v1
```

4. Add these model IDs by hand as custom models:

```
glm-5.1
kimi-k2.6
deepseek-v3.2
minimax-m2.5
qwen3-coder-next
```

These IDs were checked against the public model catalog on 2026-11-25. For the current list, see the [Model List](https://apertis.ai/models).

<aside class="admonition admonition-note">
<p class="admonition-title">Two things to know</p>

- While **Override OpenAI Base URL** is on, Cursor also sends its own managed models to that URL. Turn the override off to use Cursor's models. Cursor staff describe this in the [Cursor forum thread](https://forum.cursor.com/t/cursor-managed-models-are-routed-through-override-openai-base-url/169088).
- Tab completion keeps using Cursor's own service.

</aside>
