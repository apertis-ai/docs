---
title: "Chat Completion"
description: "Generate a model response for a conversation with the OpenAI-compatible POST /v1/chat/completions endpoint."
---

# Chat Completion
```json
/v1/chat/completions
```

## HTTP Request


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-0" aria-controls="code-tabs-1-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-1" aria-controls="code-tabs-1-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-2" aria-controls="code-tabs-1-2-panel" aria-selected="false" tabindex="-1">JavaScript</button></div>
<div class="code-tabs__panel" id="code-tabs-1-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/chat/completions \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer <APERTIS_API_KEY>" \
    -d '{
        "model": "<MODEL_ALIAS>",
        "messages": [
            {
                "role": "system",
                "content": "<MESSAGES>"
            }
        ]
    }'
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
from openai import OpenAI

client = OpenAI(
    api_key="<APERTIS_API_KEY>",
    base_url="https://api.apertis.ai/v1"
)

response = client.chat.completions.create(
    model="<MODEL_ALIAS>",
    messages=[
        {
            "role": "system",
            "content": "<MESSAGES>"
        }
    ]
)

print(response.choices[0].message.content)
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-2-panel" data-tab="JavaScript">
<p class="code-tabs__label" data-pagefind-ignore>JavaScript</p>

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: '<APERTIS_API_KEY>',
  baseURL: 'https://api.apertis.ai/v1'
});

const response = await client.chat.completions.create({
  model: '<MODEL_ALIAS>',
  messages: [
    {
      role: 'system',
      content: '<MESSAGES>'
    }
  ]
});

console.log(response.choices[0].message.content);
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


- `<APERTIS_API_KEY>`: Your API key
- `<MODEL_ALIAS>`: The alias of the model to use
- `<MESSAGES>`: The messages to send to the model

## Optional Headers

| Header | Type | Description |
|--------|------|-------------|
| `X-Timeout` | integer | Total request timeout in milliseconds. Caps the entire request lifecycle including all channel retries. Range: 5,000–300,000 ms. Default: 60,000 ms (60s). See [Request Timeout](#request-timeout). |

## Optional Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `temperature` | number | Sampling temperature (0-2). Default: 1 |
| `max_tokens` | integer | Maximum tokens in the response |
| `top_p` | number | Nucleus sampling threshold (0-1) |
| `stream` | boolean | Enable streaming. Default: false |
| `tools` | array | Tools/functions the model can call. The field order and the numbers in `parameters` reach the model as you send them; an integer above 2^53 keeps every digit. The `arguments` of a tool call in the answer, whole or streamed, reach you with the field order and the digits the model's provider sent |
| `compression` | object | [Context compression](/api/text-generation/context-compression) configuration |
| `store` | boolean | With `false`, we do not store the prompt or response content of the request. The model, the time and the usage are still recorded |

### Context Compression

Add a `compression` object to automatically summarize older conversation history and reduce token usage for long conversations:


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-2-0" aria-controls="code-tabs-2-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-2-1" aria-controls="code-tabs-2-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-2-2" aria-controls="code-tabs-2-2-panel" aria-selected="false" tabindex="-1">JavaScript</button></div>
<div class="code-tabs__panel" id="code-tabs-2-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/chat/completions \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer <APERTIS_API_KEY>" \
    -d '{
        "model": "gemini-3.1-pro-preview",
        "messages": [{"role": "user", "content": "Hello!"}],
        "compression": {"enabled": true, "model": "gpt-5.4-mini"}
    }'
```

</div>
<div class="code-tabs__panel" id="code-tabs-2-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
from openai import OpenAI

client = OpenAI(
    api_key="<APERTIS_API_KEY>",
    base_url="https://api.apertis.ai/v1"
)

response = client.chat.completions.create(
    model="gemini-3.1-pro-preview",
    messages=[{"role": "user", "content": "Hello!"}],
    extra_body={"compression": {"enabled": True, "model": "gpt-5.4-mini"}}
)
```

</div>
<div class="code-tabs__panel" id="code-tabs-2-2-panel" data-tab="JavaScript">
<p class="code-tabs__label" data-pagefind-ignore>JavaScript</p>

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: '<APERTIS_API_KEY>',
  baseURL: 'https://api.apertis.ai/v1'
});

const response = await client.chat.completions.create({
  model: 'gemini-3.1-pro-preview',
  messages: [{ role: 'user', content: 'Hello!' }],
  compression: { enabled: true, model: 'gpt-5.4-mini' }
});
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


See [Context Compression](/api/text-generation/context-compression) for full documentation.

### Request Timeout

Use the `X-Timeout` header to limit the total time a request can take, including all internal channel retries. This prevents long waits when multiple upstream providers are slow or unavailable.


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-3-0" aria-controls="code-tabs-3-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-3-1" aria-controls="code-tabs-3-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-3-2" aria-controls="code-tabs-3-2-panel" aria-selected="false" tabindex="-1">JavaScript</button></div>
<div class="code-tabs__panel" id="code-tabs-3-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/chat/completions \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer <APERTIS_API_KEY>" \
    -H "X-Timeout: 20000" \
    -d '{
        "model": "gemini-3.1-pro-preview",
        "messages": [{"role": "user", "content": "Hello!"}]
    }'
```

</div>
<div class="code-tabs__panel" id="code-tabs-3-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-apertis-key",
    base_url="https://api.apertis.ai/v1"
)

response = client.chat.completions.create(
    model="gemini-3.1-pro-preview",
    messages=[{"role": "user", "content": "Hello!"}],
    extra_headers={"X-Timeout": "20000"}  # 20 seconds
)
```

</div>
<div class="code-tabs__panel" id="code-tabs-3-2-panel" data-tab="JavaScript">
<p class="code-tabs__label" data-pagefind-ignore>JavaScript</p>

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: 'your-apertis-key',
  baseURL: 'https://api.apertis.ai/v1'
});

const response = await client.chat.completions.create(
  {
    model: 'gemini-3.1-pro-preview',
    messages: [{ role: 'user', content: 'Hello!' }]
  },
  { headers: { 'X-Timeout': '20000' } } // 20 seconds
);
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


| Setting | Value |
|---------|-------|
| Default | 60,000 ms (60 seconds) |
| Minimum | 5,000 ms (5 seconds) |
| Maximum | 300,000 ms (5 minutes) |

When the timeout is exceeded, the API returns **HTTP 408** with diagnostic headers:

| Header | Description |
|--------|-------------|
| `X-Timeout-Attempts` | Number of upstream channels attempted |
| `X-Timeout-Elapsed-Ms` | Actual elapsed time in milliseconds |

```json
{
  "error": {
    "message": "Total request timeout (20000ms) exceeded after 3 channel attempts. Set X-Timeout header to adjust.",
    "type": "timeout",
    "code": "request_timeout"
  }
}
```

<aside class="admonition admonition-tip">
<p class="admonition-title">Streaming &amp; Thinking Models</p>

For streaming requests, the timeout only applies to the initial connection phase. Once the first response chunk arrives, the timer is stopped and the stream can run as long as needed, while it keeps sending data. This ensures thinking models (e.g., `claude-opus-5.6`) are not interrupted mid-generation. A stream that sends no data for several minutes is ended: treat a stream that ends with an error or without its final event as incomplete, and send the request again.

</aside>

## Why an answer ended

`choices[0].finish_reason` says why the model stopped. In a stream it is in the last chunk that has a choice.

| Value | Meaning |
|-------|---------|
| `stop` | The model finished its answer. |
| `length` | The answer was cut at `max_tokens` or at the model's own output limit. The text may be incomplete. |
| `tool_calls` | The model asks you to call one or more of your tools. |
| `content_filter` | The provider's content filter stopped the answer. |

A reasoning model counts its reasoning against `max_tokens`. With a small limit the answer can end with `length` and no text at all; raise `max_tokens` to get one.

When a model declines a request with a refusal message, that message is in `choices[0].message.refusal`, not in `content`. In a stream it comes in pieces in `choices[0].delta.refusal`.

See also: [Fallback Models](/api/utilities/fallback-models) for per-model fallback timeout configuration.
