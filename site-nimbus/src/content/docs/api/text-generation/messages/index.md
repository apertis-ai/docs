---
title: "Messages API (Native Anthropic)"
description: "Call the native Anthropic Messages API through Apertis: endpoint, authentication, parameters, thinking, streaming and Anthropic SDK examples."
---

# Messages API (Native Anthropic)

```
POST /v1/messages
```

The Messages API is a **native Anthropic endpoint** that routes directly to Anthropic-type channels. This endpoint uses the native Anthropic request/response format without any conversion, allowing you to use Anthropic SDKs directly with Apertis.

<aside class="admonition admonition-info">
<p class="admonition-title">Native Endpoint</p>

This endpoint exclusively routes to Anthropic-type channels, ensuring full compatibility with Anthropic's API format including streaming, tool use, and all Claude-specific features.

</aside>

## HTTP Request


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-0" aria-controls="code-tabs-1-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-1" aria-controls="code-tabs-1-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-2" aria-controls="code-tabs-1-2-panel" aria-selected="false" tabindex="-1">TypeScript</button></div>
<div class="code-tabs__panel" id="code-tabs-1-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/messages \
    -H "Content-Type: application/json" \
    -H "x-api-key: <APERTIS_API_KEY>" \
    -d '{
        "model": "claude-sonnet-4-6",
        "max_tokens": 1024,
        "messages": [
            {"role": "user", "content": "Hello, Claude!"}
        ]
    }'
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
import anthropic

client = anthropic.Anthropic(
    api_key="<APERTIS_API_KEY>",
    base_url="https://api.apertis.ai"
)

message = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "Hello, Claude!"}
    ]
)

print(message.content[0].text)
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-2-panel" data-tab="TypeScript">
<p class="code-tabs__label" data-pagefind-ignore>TypeScript</p>

```typescript
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: '<APERTIS_API_KEY>',
  baseURL: 'https://api.apertis.ai'
});

const message: Anthropic.Message = await client.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 1024,
  messages: [
    { role: 'user', content: 'Hello, Claude!' }
  ]
});

const block = message.content[0];
if (block.type === 'text') console.log(block.text);
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


<aside class="admonition admonition-note">
<p class="admonition-title">Note</p>

The `anthropic-version` header is optional and will be ignored. Apertis handles API version compatibility automatically.

</aside>

## Authentication

The Messages API supports both authentication methods:

| Header | Format | Example |
|--------|--------|---------|
| `x-api-key` | Anthropic style | `x-api-key: sk-your-api-key` |
| `Authorization` | Bearer token | `Authorization: Bearer sk-your-api-key` |

## Parameters

### Required Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `model` | string | The Claude model to use |
| `messages` | array | Array of message objects |
| `max_tokens` | integer | Maximum tokens in the response. `0` pre-warms the prompt cache (see below) |

### Optional Parameters (Native Anthropic)

| Parameter | Type | Description |
|-----------|------|-------------|
| `system` | string | System prompt (top-level, not in messages) |
| `temperature` | number | Sampling temperature (0-1). Default: 1 |
| `top_p` | number | Nucleus sampling threshold (0-1) |
| `top_k` | integer | Top-k sampling (Anthropic specific) |
| `stream` | boolean | Enable streaming. Default: false |
| `stop_sequences` | array | Custom stop sequences |
| `tools` | array | Tools/functions the model can call. The field order and the numbers in `input_schema`, and in the `input` of earlier `tool_use` blocks, reach the model as you send them; an integer above 2^53 keeps every digit. The `input` of a `tool_use` block in the answer, whole or streamed, reaches you with the field order and the digits the model's provider sent |
| `tool_choice` | object | Controls tool selection behavior |
| `metadata` | object | Request metadata (e.g., user_id) |
| `thinking` | object | Extended thinking configuration (see below) |

### Thinking Parameter

The `thinking` parameter enables Claude's extended thinking capability for more complex reasoning:

| Option | Type | Description |
|--------|------|-------------|
| `type` | string | `"adaptive"`, `"enabled"` or `"disabled"`; which ones a model accepts is below |
| `budget_tokens` | integer | Token budget for thinking, with `"enabled"` only: at least 1024 and below `max_tokens` |
| `display` | string | `"summarized"` returns readable thinking text, `"omitted"` returns an empty `thinking` field |

| Models | `type` to send |
|--------|----------------|
| Claude Opus 4.7, Claude Sonnet 5, Claude Haiku 5.5 and later | `"adaptive"`; `"enabled"` returns a 400 error |
| Claude Opus 4.6, Claude Sonnet 4.6 | `"adaptive"`; `"enabled"` still works and is deprecated |
| Claude Haiku 4.5, Claude Sonnet 4.5 and earlier | `"enabled"` with `budget_tokens`; `"adaptive"` returns a 400 error |

Claude Opus 5.5 always thinks, so its answer comes after a `thinking` block: read the block whose `type` is `text`, not the first one. Thinking tokens count toward `max_tokens`.


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-2-0" aria-controls="code-tabs-2-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-2-1" aria-controls="code-tabs-2-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-2-2" aria-controls="code-tabs-2-2-panel" aria-selected="false" tabindex="-1">TypeScript</button></div>
<div class="code-tabs__panel" id="code-tabs-2-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/messages \
    -H "Content-Type: application/json" \
    -H "x-api-key: <APERTIS_API_KEY>" \
    -d '{
        "model": "claude-opus-5.5",
        "max_tokens": 16000,
        "thinking": {"type": "adaptive", "display": "summarized"},
        "messages": [
            {"role": "user", "content": "Solve this complex math problem step by step..."}
        ]
    }'
```

</div>
<div class="code-tabs__panel" id="code-tabs-2-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
# Extended Thinking Example
message = client.messages.create(
    model="claude-opus-5.5",
    max_tokens=16000,
    thinking={
        "type": "adaptive",
        "display": "summarized"
    },
    messages=[
        {"role": "user", "content": "Solve this complex math problem step by step..."}
    ]
)
```

</div>
<div class="code-tabs__panel" id="code-tabs-2-2-panel" data-tab="TypeScript">
<p class="code-tabs__label" data-pagefind-ignore>TypeScript</p>

```typescript
// Extended Thinking Example
const message = await client.messages.create({
  model: 'claude-opus-5.5',
  max_tokens: 16000,
  thinking: {
    type: 'adaptive',
    display: 'summarized'
  },
  messages: [
    { role: 'user', content: 'Solve this complex math problem step by step...' }
  ]
});
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


### Extended Parameters (OpenAI-compatible)

These additional parameters are supported for compatibility with upstream providers:

| Parameter | Type | Description |
|-----------|------|-------------|
| `n` | integer | Number of completions to generate. Default: 1 |
| `stop` | string/array | Up to 4 sequences where the API will stop generating |
| `presence_penalty` | number | Penalize new topics (-2.0 to 2.0). Default: 0 |
| `frequency_penalty` | number | Penalize repetition (-2.0 to 2.0). Default: 0 |
| `logit_bias` | object | Map of token IDs to bias values (-100 to 100) |
| `user` | string | Unique identifier for end-user tracking |
| `response_format` | object | Specify output format (e.g., JSON mode) |
| `seed` | number | Seed for deterministic sampling |

### Prompt Cache Billing

On Claude models, cache prices apply only to a request that sets `cache_control`: at the top level, or on a tool, a system block or a message block. Without it, the whole prompt is billed at the input price, and `usage` reports it in `input_tokens` with `cache_creation_input_tokens` and `cache_read_input_tokens` at `0`.

### Pre-warming the Prompt Cache

A `POST /v1/messages` request with `max_tokens: 0` writes the cacheable prefix of the request into the prompt cache without generating any output, so the first real request reads it from the cache. The response has an empty `content` array and `stop_reason` `max_tokens`. Mark the prefix with `cache_control` as usual.

```bash
curl https://api.apertis.ai/v1/messages \
  -H "x-api-key: <APERTIS_API_KEY>" \
  -H "content-type: application/json" \
  -d '{
    "model": "claude-sonnet-4-6",
    "max_tokens": 0,
    "system": [
      {
        "type": "text",
        "text": "You are an expert software engineer with deep knowledge of distributed systems...",
        "cache_control": {"type": "ephemeral"}
      }
    ],
    "messages": [{"role": "user", "content": "warmup"}]
  }'
```

A pre-warm `/v1/messages` request is billed like any other request: its input tokens and the cache write in its `usage`. It returns no output tokens.

## Example Usage

### Python (Anthropic SDK)

```python
import anthropic

client = anthropic.Anthropic(
    api_key="sk-your-api-key",
    base_url="https://api.apertis.ai"
)

message = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "What is the meaning of life?"}
    ]
)

print(message.content[0].text)
```

### JavaScript (Anthropic SDK)

```javascript
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: 'sk-your-api-key',
  baseURL: 'https://api.apertis.ai'
});

const message = await client.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 1024,
  messages: [
    { role: 'user', content: 'What is the meaning of life?' }
  ]
});

console.log(message.content[0].text);
```

### With System Prompt


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-3-0" aria-controls="code-tabs-3-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-3-1" aria-controls="code-tabs-3-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-3-2" aria-controls="code-tabs-3-2-panel" aria-selected="false" tabindex="-1">TypeScript</button></div>
<div class="code-tabs__panel" id="code-tabs-3-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/messages \
    -H "Content-Type: application/json" \
    -H "x-api-key: <APERTIS_API_KEY>" \
    -d '{
        "model": "claude-sonnet-4-6",
        "max_tokens": 1024,
        "system": "You are a helpful assistant that speaks like a pirate.",
        "messages": [
            {"role": "user", "content": "Tell me about the weather."}
        ]
    }'
```

</div>
<div class="code-tabs__panel" id="code-tabs-3-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
message = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=1024,
    system="You are a helpful assistant that speaks like a pirate.",
    messages=[
        {"role": "user", "content": "Tell me about the weather."}
    ]
)
```

</div>
<div class="code-tabs__panel" id="code-tabs-3-2-panel" data-tab="TypeScript">
<p class="code-tabs__label" data-pagefind-ignore>TypeScript</p>

```typescript
const message = await client.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 1024,
  system: 'You are a helpful assistant that speaks like a pirate.',
  messages: [
    { role: 'user', content: 'Tell me about the weather.' }
  ]
});
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


### Multi-turn Conversation


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-4-0" aria-controls="code-tabs-4-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-4-1" aria-controls="code-tabs-4-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-4-2" aria-controls="code-tabs-4-2-panel" aria-selected="false" tabindex="-1">TypeScript</button></div>
<div class="code-tabs__panel" id="code-tabs-4-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/messages \
    -H "Content-Type: application/json" \
    -H "x-api-key: <APERTIS_API_KEY>" \
    -d '{
        "model": "claude-sonnet-4-6",
        "max_tokens": 1024,
        "messages": [
            {"role": "user", "content": "What is Python?"},
            {"role": "assistant", "content": "Python is a high-level programming language..."},
            {"role": "user", "content": "How do I install it?"}
        ]
    }'
```

</div>
<div class="code-tabs__panel" id="code-tabs-4-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
message = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "What is Python?"},
        {"role": "assistant", "content": "Python is a high-level programming language..."},
        {"role": "user", "content": "How do I install it?"}
    ]
)
```

</div>
<div class="code-tabs__panel" id="code-tabs-4-2-panel" data-tab="TypeScript">
<p class="code-tabs__label" data-pagefind-ignore>TypeScript</p>

```typescript
const message = await client.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 1024,
  messages: [
    { role: 'user', content: 'What is Python?' },
    { role: 'assistant', content: 'Python is a high-level programming language...' },
    { role: 'user', content: 'How do I install it?' }
  ]
});
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


### Streaming

```python
with client.messages.stream(
    model="claude-sonnet-4-6",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Write a poem about coding."}]
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
```

### Streaming with curl

```bash
curl https://api.apertis.ai/v1/messages \
  -H "x-api-key: <APERTIS_API_KEY>" \
  -H "Content-Type: application/json" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "claude-sonnet-4-6",
    "max_tokens": 100,
    "stream": true,
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

SSE events returned:
- `message_start` - Initial message metadata
- `content_block_start` - Start of content block
- `content_block_delta` - Incremental text chunks
- `content_block_stop` - End of content block
- `message_delta` - Final usage and stop reason
- `message_stop` - Stream complete
- `error` - The answer failed after the stream began; no `message_stop` follows

### Vision (Image Input)

Send a picture as an `image` block, with `base64` data or with a public address: `"source": {"type": "url", "url": "<IMAGE_URL>"}`. This works for Claude models and for every other model with image input; the [model list](https://apertis.ai/models) shows which models have it. A `tool_result` can hold pictures too.

A model without image input does not see the picture. It gets a short text note in its place and answers the rest of the request.


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-5-0" aria-controls="code-tabs-5-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-5-1" aria-controls="code-tabs-5-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-5-2" aria-controls="code-tabs-5-2-panel" aria-selected="false" tabindex="-1">TypeScript</button></div>
<div class="code-tabs__panel" id="code-tabs-5-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/messages \
    -H "Content-Type: application/json" \
    -H "x-api-key: <APERTIS_API_KEY>" \
    -d '{
        "model": "claude-sonnet-4-6",
        "max_tokens": 1024,
        "messages": [
            {
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {"type": "base64", "media_type": "image/png", "data": "<BASE64_IMAGE_DATA>"}
                    },
                    {"type": "text", "text": "What do you see in this image?"}
                ]
            }
        ]
    }'
```

</div>
<div class="code-tabs__panel" id="code-tabs-5-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
import base64

with open("image.png", "rb") as f:
    image_data = base64.standard_b64encode(f.read()).decode("utf-8")

message = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=1024,
    messages=[
        {
            "role": "user",
            "content": [
                {
                    "type": "image",
                    "source": {
                        "type": "base64",
                        "media_type": "image/png",
                        "data": image_data
                    }
                },
                {
                    "type": "text",
                    "text": "What do you see in this image?"
                }
            ]
        }
    ]
)
```

</div>
<div class="code-tabs__panel" id="code-tabs-5-2-panel" data-tab="TypeScript">
<p class="code-tabs__label" data-pagefind-ignore>TypeScript</p>

```typescript
import fs from 'node:fs';

const imageData = fs.readFileSync('image.png').toString('base64');

const message = await client.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 1024,
  messages: [
    {
      role: 'user',
      content: [
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: 'image/png',
            data: imageData
          }
        },
        {
          type: 'text',
          text: 'What do you see in this image?'
        }
      ]
    }
  ]
});
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


### PDF Document Input

Claude can analyze PDF documents directly. Use the `document` content type with base64-encoded PDF data:


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-6-0" aria-controls="code-tabs-6-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-6-1" aria-controls="code-tabs-6-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-6-2" aria-controls="code-tabs-6-2-panel" aria-selected="false" tabindex="-1">TypeScript</button></div>
<div class="code-tabs__panel" id="code-tabs-6-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/messages \
    -H "Content-Type: application/json" \
    -H "x-api-key: <APERTIS_API_KEY>" \
    -d '{
        "model": "claude-sonnet-4-6",
        "max_tokens": 4096,
        "messages": [
            {
                "role": "user",
                "content": [
                    {
                        "type": "document",
                        "source": {"type": "base64", "media_type": "application/pdf", "data": "<BASE64_PDF_DATA>"}
                    },
                    {"type": "text", "text": "Summarize this document."}
                ]
            }
        ]
    }'
```

</div>
<div class="code-tabs__panel" id="code-tabs-6-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
import base64

with open("document.pdf", "rb") as f:
    pdf_data = base64.standard_b64encode(f.read()).decode("utf-8")

message = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=4096,
    messages=[
        {
            "role": "user",
            "content": [
                {
                    "type": "document",
                    "source": {
                        "type": "base64",
                        "media_type": "application/pdf",
                        "data": pdf_data
                    }
                },
                {
                    "type": "text",
                    "text": "Summarize this document."
                }
            ]
        }
    ]
)
```

</div>
<div class="code-tabs__panel" id="code-tabs-6-2-panel" data-tab="TypeScript">
<p class="code-tabs__label" data-pagefind-ignore>TypeScript</p>

```typescript
import fs from 'node:fs';

const pdfData = fs.readFileSync('document.pdf').toString('base64');

const message = await client.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 4096,
  messages: [
    {
      role: 'user',
      content: [
        {
          type: 'document',
          source: {
            type: 'base64',
            media_type: 'application/pdf',
            data: pdfData
          }
        },
        {
          type: 'text',
          text: 'Summarize this document.'
        }
      ]
    }
  ]
});
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


#### Document Source Options

| Field | Type | Description |
|-------|------|-------------|
| `type` | string | `"base64"` for encoded data |
| `media_type` | string | `"application/pdf"` for PDF files |
| `data` | string | Base64-encoded document content |

<aside class="admonition admonition-tip">
<p class="admonition-title">Supported Formats</p>

Currently, PDF (`application/pdf`) is the primary supported document format for Claude models.

</aside>

## Response Format

```json
{
  "id": "msg_abc123",
  "type": "message",
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "Hello! How can I help you today?"
    }
  ],
  "model": "claude-sonnet-4-6",
  "stop_reason": "end_turn",
  "usage": {
    "input_tokens": 12,
    "output_tokens": 10
  }
}
```

## Why an answer ended

`stop_reason` says why the model stopped. In a stream it is in the `message_delta` event.

| Value | Meaning |
|-------|---------|
| `end_turn` | The model finished its answer. |
| `max_tokens` | The answer was cut at `max_tokens` or at the model's own output limit. The text may be incomplete. |
| `stop_sequence` | One of your `stop_sequences` was generated. Claude models only; other models report `end_turn`. |
| `tool_use` | The model asks you to call one or more of your tools. |
| `refusal` | The model declined the request. With a non-Claude model, the text of the answer is its refusal message. |

### When an answer fails

An answer that fails before any of it is sent gets an HTTP error, never an empty message. If the request itself caused the failure, such as a prompt over the model's context length, the error is a `400` with `type` `invalid_request_error`; change the request before you send it again.

A stream that fails after its first text ends with an `error` event and has no `message_stop`. The text you received is incomplete.

## Supported Models

The Messages API supports Claude models via Anthropic-type channels:

| Model | Description |
|-------|-------------|
| `claude-opus-5.5` | Claude Opus 5.5 - most capable |
| `claude-sonnet-4-6` | Claude Sonnet 4.6 - balanced |
| `claude-haiku-5.5` | Claude Haiku 5.5 - fast and efficient |
| `claude-haiku-4.5` | Claude Haiku 4.5 - previous Haiku |

<aside class="admonition admonition-note">
<p class="admonition-title">Claude and non-Claude models</p>

Claude models are routed to Anthropic-type channels. Non-Claude models are also accepted on this endpoint: the request is converted to the Chat Completions format and the response is converted back.

Note: Some OpenAI models only support the [Responses API](/api/text-generation/responses) and cannot be used with this endpoint.

</aside>

## Differences from Direct Anthropic API

| Feature | Apertis | Direct Anthropic |
|---------|---------|------------------|
| Base URL | `https://api.apertis.ai` | `https://api.anthropic.com` |
| API Key | Apertis API key | Anthropic API key |
| Request Format | Native Anthropic (no conversion) | Native Anthropic |
| Streaming | Full SSE support | Full SSE support |
| Billing | Unified Apertis billing | Anthropic billing |

## Count tokens

```json
POST /v1/messages/count_tokens
```

Estimates the input tokens of a Messages request without running a model. Authenticate as for `/v1/messages`.

```bash
curl https://api.apertis.ai/v1/messages/count_tokens \
  -H "x-api-key: <APERTIS_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-sonnet-4-6",
    "system": "You are a helpful assistant.",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

```json
{ "input_tokens": 17 }
```

| Field | Required | Description |
|---|---|---|
| `model` | Yes | Model name |
| `messages` | Yes | At least one message |
| `system` | No | System prompt, as a string or text blocks |
| `tools` | No | Tool definitions |

The number is an estimate and can differ from the usage a real request reports. Images, documents and tool result content are not counted. An invalid request returns `400` in the Anthropic error format, with `error.type` `invalid_request_error`.

## Context Compression

The Messages API supports [context compression](/api/text-generation/context-compression) to automatically summarize older conversation history and reduce token usage.

### Using the Anthropic SDK

```python
message = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=1024,
    messages=[
        {"role": "user", "content": "Hello!"}
    ],
    extra_body={
        "compression": {
            "enabled": True,
            "strategy": "on",
            "model": "gpt-5.4-mini"
        }
    }
)
```

### Using cURL

```bash
curl https://api.apertis.ai/v1/messages \
  -H "x-api-key: <APERTIS_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-sonnet-4-6",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "Hello!"}],
    "compression": {"enabled": true, "model": "gpt-5.4-mini"}
  }'
```

See [Context Compression](/api/text-generation/context-compression) for full documentation including strategies, configuration, and response headers.

## Related Topics

- [Chat Completions](/api/text-generation/chat-completions) - OpenAI-compatible format
- [Responses API](/api/text-generation/responses) - OpenAI Responses format
- [Context Compression](/api/text-generation/context-compression) - Reduce token usage for long conversations
- [Models](/api/utilities/models) - List available models
