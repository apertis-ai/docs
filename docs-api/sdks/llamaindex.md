# LlamaIndex

LlamaIndex has native support for Apertis through the `llama-index-llms-apertis` package.

## Installation

```bash
pip install llama-index-llms-apertis llama-index
```

## Basic Setup

```python
from llama_index.llms.apertis import Apertis
from llama_index.core.llms import ChatMessage

# Configure with your API key from https://apertis.ai/setting?tab=keys
llm = Apertis(
    api_key="sk-your-api-key",
    model="{{model:gpt}}",
    max_tokens=256,
    context_window=4096,
)
```

## Chat API

```python
message = ChatMessage(role="user", content="Tell me a joke")
resp = llm.chat([message])
print(resp)
```

### Streaming Chat

```python
message = ChatMessage(role="user", content="Tell me a story in 250 words")
resp = llm.stream_chat([message])
for r in resp:
    print(r.delta, end="")
```

## Completion API

```python
resp = llm.complete("Tell me a joke")
print(resp)
```

### Streaming Completion

```python
resp = llm.stream_complete("Tell me a story in 250 words")
for r in resp:
    print(r.delta, end="")
```

## Using Different Models

Use any compatible model returned by the Apertis model catalog:

```python
# OpenAI GPT
llm = Apertis(model="{{model:gpt}}")

# Anthropic Claude
llm = Apertis(model="{{model:claude-sonnet}}")

# Google Gemini
llm = Apertis(model="{{model:gemini-pro}}")
```

## Context Compression

Enable [context compression](/api/text-generation/context-compression) via extra headers to reduce token usage for long conversations:

```python
from llama_index.llms.openai_like import OpenAILike

llm = OpenAILike(
    model="{{model:gpt}}",
    api_key="APERTIS_API_KEY",
    api_base="https://api.apertis.ai/v1",
    additional_kwargs={
        "extra_headers": {
            "X-Context-Compression": "on",
            "X-Compression-Model": "{{model:gpt-mini}}",
        }
    },
)

response = llm.complete("Summarize the key points from our discussion")
```

## Supported Models

| Provider | Model ID |
|----------|----------|
| OpenAI | `{{model:gpt}}`, `{{model:gpt-mini}}` |
| Anthropic | `{{model:claude-sonnet}}`, `{{model:claude-haiku}}` |
| Google | `{{model:gemini-pro}}`, `{{model:gemini-flash}}` |

For the full list of models, visit [Apertis Models](https://apertis.ai/models).
