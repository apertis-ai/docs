---
title: "Request Lookup"
description: "Look up a past request by its request ID: response fields, timing and errors, and why unknown or other keys' IDs all return 404."
---

# Request Lookup

```json
GET /v1/requests/{request_id}
```

Returns what one request made with your API key cost and how it ran: the model, the token counts (including prompt-cache reads and writes), the latency, the time to first token, the finish reason and the amount charged. Every response from the API carries the request's ID in the `X-Apertis-Request-Id` header; pass that ID here.

A key can look up only its own requests. The ID of another account's request, the ID of a request made with a different key, an ID that does not exist and an ID longer than 64 characters all return the same `404`.

## Example


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-0" aria-controls="code-tabs-1-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-1" aria-controls="code-tabs-1-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-2" aria-controls="code-tabs-1-2-panel" aria-selected="false" tabindex="-1">JavaScript</button></div>
<div class="code-tabs__panel" id="code-tabs-1-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl "https://api.apertis.ai/v1/requests/<REQUEST_ID>" \
    -H "Authorization: Bearer <APERTIS_API_KEY>"
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
import requests

response = requests.get(
    "https://api.apertis.ai/v1/requests/<REQUEST_ID>",
    headers={"Authorization": "Bearer <APERTIS_API_KEY>"},
)
print(response.json()["data"]["total_charged_usd"])
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-2-panel" data-tab="JavaScript">
<p class="code-tabs__label" data-pagefind-ignore>JavaScript</p>

```javascript
const response = await fetch('https://api.apertis.ai/v1/requests/<REQUEST_ID>', {
  headers: { Authorization: 'Bearer <APERTIS_API_KEY>' },
});
const { data } = await response.json();
console.log(data.total_charged_usd);
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


- `<REQUEST_ID>`: The value of the `X-Apertis-Request-Id` response header
- `<APERTIS_API_KEY>`: The API key that made the request

## Response

```json
{
  "success": true,
  "data": {
    "request_id": "<REQUEST_ID>",
    "total_charged_usd": 0.001842,
    "entries": [
      {
        "created_at": 1795910400,
        "model": "gpt-6-sol",
        "type": "request",
        "billed_to": "credits",
        "charged_usd": 0.001842,
        "usage": {
          "prompt_tokens": 1200,
          "completion_tokens": 310,
          "cache_read_tokens": 800,
          "cache_write_5m_tokens": 0,
          "cache_write_1h_tokens": 0,
          "reasoning_tokens": 64
        },
        "latency_ms": 2140,
        "ttft_ms": 480,
        "is_stream": true,
        "finish_reason": "stop"
      }
    ]
  }
}
```

### Data fields

| Field | Description |
|-------|-------------|
| `request_id` | The ID you asked for |
| `total_charged_usd` | Sum of the amounts in `entries` that were charged to your credits |
| `entries` | One entry per billed step of the request, oldest first, at most 20. A request can have more than one entry when part of its work was billed as a separate step under the same ID |

### Entry fields

| Field | Description |
|-------|-------------|
| `created_at` | Unix timestamp, in seconds |
| `model` | The model that was billed |
| `type` | `request`, or `cache_hit` when the response came from the response cache |
| `billed_to` | `credits`, `subscription` or `subscription_and_credits` |
| `charged_usd` | Amount charged to your credits, in USD. `0` when `billed_to` is `subscription`. `null` when `billed_to` is `subscription_and_credits`, because the split between the plan and your credits is not reported here |
| `usage.prompt_tokens` | Input tokens |
| `usage.completion_tokens` | Output tokens |
| `usage.cache_read_tokens` | Input tokens read from the prompt cache |
| `usage.cache_write_5m_tokens` | Input tokens written to the 5-minute prompt cache (the 30-minute cache on OpenAI models) |
| `usage.cache_write_1h_tokens` | Input tokens written to the 1-hour prompt cache (the 12-hour cache on OpenAI models) |
| `usage.reasoning_tokens` | Reasoning tokens, when the model reports them |
| `latency_ms` | Total request time in milliseconds, when measured |
| `ttft_ms` | Time to first token in milliseconds, when measured |
| `is_stream` | Whether the request was streamed, when recorded |
| `finish_reason` | Why generation stopped, when recorded |
| `billing_reason` | Why the request was charged what it was, when recorded. See [Billing reasons](#billing-reasons) |

Fields marked "when measured", "when recorded" or "when the model reports them" are left out of the entry when there is no value.

## Billing reasons

`billing_reason` explains the `charged_usd` of an entry. Values starting with `billed_` mean the request was charged; values starting with `free_` mean it was not. `estimate_upstream_unverified` is also a charge.

| Value | Meaning |
|-------|---------|
| `billed_usage` | Charged for the usage of a completed answer |
| `billed_per_request` | Charged the model's fixed per-request price |
| `billed_partial_client_left` | The client disconnected after output started; charged for the usage delivered |
| `billed_partial_upstream_failed` | The provider failed after output started, or ended an answer with an error and reported usage; charged |
| `billed_cache_only` | The answer was empty; charged for the cached prompt only |
| `billed_reserved_bound` | Part of an audio response was delivered; charged the reserved amount |
| `estimate_upstream_unverified` | Charged an estimate of the usage, because the provider reported none |
| `free_upstream_error` | The model provider returned an error; not charged |
| `free_upstream_cut_short` | The provider failed mid-stream before any usable output; not charged |
| `free_timeout` | The request timed out before any output; not charged |
| `free_client_left_before_output` | The client disconnected before any output; not charged |
| `free_empty_answer` | The answer was empty; not charged |
| `free_empty_per_request` | A per-request priced call produced no output; not charged |
| `free_outcome_unknown` | The outcome could not be confirmed; not charged |
| `free_settlement_refused` | Your credits or key limit refused the charge; not charged |

Entries with no recorded reason leave the field out.

## Export traces with OpenTelemetry

Instead of looking requests up one at a time, you can have Apertis send one OpenTelemetry span per request to your own collector. In the dashboard, open **Settings → Preferences → Observability** and select **Add destination**.

A destination has:

- **Collector URL**: the full traces URL, such as `https://collector.example.com:4318/v1/traces`. It must use `https` on port 443 or 4318 and resolve to a public address. Redirects are not followed.
- **Headers** (optional): up to 10, for example `Authorization`. Saved values are stored encrypted and never shown again.
- **Default sample rate**: from `0` to `1`, the share of requests exported. **Sampling** sets a different rate for one API key; `0` exports nothing for that key.

You can have up to 3 destinations. **Send test span** checks that your collector accepts data.

Spans are sent as OTLP over HTTP, protobuf encoded and gzip compressed. A span is named after the operation and the model you asked for. If your request carries a valid W3C `traceparent` header, the span joins that trace.

| Attribute | Value |
|-----------|-------|
| `gen_ai.operation.name` | The kind of call, such as `chat` or `embeddings` |
| `gen_ai.request.model` | The model you asked for |
| `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens` | Token counts |
| `apertis.usage.cache_read_tokens`, `apertis.usage.cache_write_tokens` | Prompt-cache token counts |
| `apertis.cost.usd` | The price of the request, in USD |
| `apertis.billing.mode` | Whether the request was billed to your plan or as pay-as-you-go |
| `apertis.request_id` | The request ID, as in `X-Apertis-Request-Id` |
| `apertis.api_key.id`, `apertis.api_key.name` | The API key that made the request |
| `apertis.stream` | Whether the request was streamed |
| `apertis.ttft_ms` | Time to first token in milliseconds, when measured |
| `apertis.response_cache_hit` | Present when the answer came from the response cache |
| `http.response.status_code` | The status returned to you |
| `error.type`, `apertis.failure.verdict` | On failed requests, why the request failed |

Token, cost and billing attributes are present on successful requests. Spans never contain prompts, responses or tool arguments.

Export does not change how your requests are answered or billed. It is best effort: spans can be dropped, for example when your collector is slow or a daily limit is reached, so do not use them as a billing record. After 20 failed deliveries in a row over at least 10 minutes, the destination is paused; fix the collector and select **Resume**.

Destinations added in the dashboard receive requests made with your personal API keys, not with organization keys.

## Timing

A request is billed after its response has been sent. A lookup made immediately after the response can therefore return `404`; repeat it after a short wait.

## Errors

| Status | `error.code` | Meaning |
|--------|--------------|---------|
| `401` | | The API key is missing or not valid |
| `403` | | A restricted key without the `key_info` permission |
| `404` | `request_not_found` | The ID is unknown, belongs to another account or key, or is not billed yet |
| `429` | | Too many lookups. Retry after the `Retry-After` interval |

A key created with restricted permissions needs the **Read this key's info and usage** (`key_info`) permission to call this endpoint. Keys without permission restrictions can always call it.

Lookups are rate limited per account. See [Rate Limits](/billing/rate-limits).

## Reading the request ID in a browser

The `X-Apertis-Request-Id` header is exposed to browser code through CORS, so `response.headers.get('X-Apertis-Request-Id')` works in a `fetch` call to the API.
