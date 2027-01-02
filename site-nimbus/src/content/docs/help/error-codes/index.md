---
title: "Error Codes"
---

# Error Codes

This reference documents all error codes returned by the Apertis API, along with their meanings and recommended solutions.

## Error Response Format

All API errors follow this structure:

```json
{
  "error": {
    "message": "Human-readable error description",
    "type": "error_category",
    "code": "specific_error_code",
    "param": "parameter_name"  // Optional: which parameter caused the error
  }
}
```

## HTTP Status Codes

### Quick Reference

| Status | Meaning | Action |
|--------|---------|--------|
| 200 | Success | Request completed |
| 400 | Bad Request | Fix request parameters |
| 401 | Unauthorized | Check API key |
| 402 | Payment Required | Add credits |
| 403 | Forbidden | Check permissions |
| 404 | Not Found | Check endpoint/model |
| 429 | Too Many Requests | Reduce request rate |
| 500 | Server Error | Retry or contact support |
| 502 | Bad Gateway | Retry request |
| 503 | Service Unavailable | Check status page |

---

## Authentication Errors (401)

### `invalid_api_key`

```json
{
  "error": {
    "message": "Invalid API key provided",
    "type": "authentication_error",
    "code": "invalid_api_key"
  }
}
```

**Causes:**
- API key doesn't exist
- API key was deleted
- Typo in API key

**Solutions:**
1. Verify key in dashboard
2. Create a new key if needed
3. Check for copy/paste errors

### `missing_api_key`

```json
{
  "error": {
    "message": "API key is missing",
    "type": "authentication_error",
    "code": "missing_api_key"
  }
}
```

**Solution:**
Add the Authorization header:
```bash
-H "Authorization: Bearer sk-your-api-key"
```

### `expired_api_key`

```json
{
  "error": {
    "message": "API key has expired",
    "type": "authentication_error",
    "code": "expired_api_key"
  }
}
```

**Solution:**
Create a new API key or extend the expiration date.

---

## Billing Errors (402)

### `quota_exceeded`

```json
{
  "error": {
    "message": "You have exceeded your quota",
    "type": "billing_error",
    "code": "quota_exceeded"
  }
}
```

**Causes:**
- API key credits exhausted
- Account credits used up

**Solution:**
Add credits to the account.

### `PAYG_INSUFFICIENT_BALANCE`

The plan allowance left in this cycle does not cover the request, PAYG fallback is on, and the account credits cannot pay the rest. It is not a rate limit.

```json
{
  "error": {
    "code": "PAYG_INSUFFICIENT_BALANCE",
    "message": "Plan allowance for this cycle does not cover this request: model gpt-5.4 requires 0.80 and 0.60 is remaining; it resets at 2027-01-15T09:00:00Z. The rest is paid from account credits. Insufficient account credits for the PAYG portion (current: $0.0000, need: $0.0010)",
    "details": {
      "cycle_resets_at": "2027-01-15T09:00:00Z",
      "multiplier": 0.8,
      "quota_required": 0.8,
      "quota_remaining": 0.6
    }
  }
}
```

`details` holds further fields about the credits.

**Solutions:**
1. Add credits to the account
2. Use a model with a lower rate that still fits the allowance left
3. Wait for the allowance reset, or upgrade the plan

### `insufficient_balance`

Returned with HTTP 403 when the account has no pay-as-you-go credits left. The response carries the code `insufficient_user_quota`.

```json
{
  "error": {
    "message": "PAYG credits must be positive. Please top up credits and try again. (request id: 2026120309185834499756371677947)",
    "type": "api_error",
    "param": "",
    "code": "insufficient_user_quota"
  }
}
```

**Solution:**
Add credits to your account via the dashboard.

### `subscription_expired`

```json
{
  "error": {
    "message": "Your subscription has expired",
    "type": "billing_error",
    "code": "subscription_expired"
  }
}
```

**Solution:**
Renew your subscription or switch to PAYG.

### `payment_failed`

```json
{
  "error": {
    "message": "Payment processing failed",
    "type": "billing_error",
    "code": "payment_failed"
  }
}
```

**Solutions:**
1. Check payment method is valid
2. Ensure sufficient funds on card
3. Try a different payment method

---

## Permission Errors (403)

### `access_denied`

```json
{
  "error": {
    "message": "Access denied to this resource",
    "type": "permission_error",
    "code": "access_denied"
  }
}
```

**Causes:**
- Account suspended
- Resource access restricted
- IP address not in the key's allowlist

### `model_access_denied`

```json
{
  "error": {
    "message": "Your API key does not have access to this model",
    "type": "permission_error",
    "code": "model_access_denied"
  }
}
```

**Solutions:**
1. Check API key model restrictions
2. Use a different API key
3. Update key permissions

### `ip_not_allowed`

```json
{
  "error": {
    "message": "Request from this IP is not allowed",
    "type": "permission_error",
    "code": "ip_not_allowed"
  }
}
```

**Solution:**
Edit the key and add your address to **IP allowlist** under **Limits & routing**. Write a single address as a range, for example `198.51.100.50/32`.

### `account_suspended`

```json
{
  "error": {
    "message": "Your account has been suspended",
    "type": "permission_error",
    "code": "account_suspended"
  }
}
```

**Solution:**
Contact support at hi@apertis.ai

---

## Not Found Errors (404)

### `model_not_found`

```json
{
  "error": {
    "message": "The model 'xyz' does not exist",
    "type": "invalid_request_error",
    "code": "model_not_found"
  }
}
```

**Solutions:**
1. Check model name spelling
2. List available models: `GET /v1/models`
3. Model may be deprecated

### `endpoint_not_found`

```json
{
  "error": {
    "message": "The requested endpoint does not exist",
    "type": "invalid_request_error",
    "code": "endpoint_not_found"
  }
}
```

**Solution:**
Check the API endpoint path.

---

## Validation Errors (400)

### `invalid_request`

```json
{
  "error": {
    "message": "Invalid request format",
    "type": "invalid_request_error",
    "code": "invalid_request"
  }
}
```

**Common causes:**
- Malformed JSON
- Invalid Content-Type
- Missing required fields

### `invalid_parameter`

```json
{
  "error": {
    "message": "Invalid value for parameter 'temperature'",
    "type": "invalid_request_error",
    "code": "invalid_parameter",
    "param": "temperature"
  }
}
```

**Solution:**
Check parameter constraints:

| Parameter | Valid Range |
|-----------|-------------|
| temperature | 0.0 - 2.0 |
| top_p | 0.0 - 1.0 |
| max_tokens | 1 - model limit |
| n | 1 - 128 |

### `missing_parameter`

```json
{
  "error": {
    "message": "Missing required parameter 'messages'",
    "type": "invalid_request_error",
    "code": "missing_parameter",
    "param": "messages"
  }
}
```

**Solution:**
Include all required parameters in your request.

### `context_length_exceeded`

```json
{
  "error": {
    "message": "Maximum context length exceeded",
    "type": "invalid_request_error",
    "code": "context_length_exceeded"
  }
}
```

**Solutions:**
1. Reduce prompt length
2. Use a model with larger context
3. Summarize previous messages

Context limits differ by model. See the [Model List](https://apertis.ai/models) or the `context_length` field of `GET /api/models`.

### `invalid_image`

```json
{
  "error": {
    "message": "Invalid image format or size",
    "type": "invalid_request_error",
    "code": "invalid_image"
  }
}
```

**Solutions:**
1. Use supported formats (PNG, JPEG, WebP, GIF)
2. Reduce image size (max 20MB)
3. Check base64 encoding

### `invalid_image_url`

```json
{
  "error": {
    "message": "Unable to download the image from the provided URL: it does not exist. Verify the URL is publicly reachable and try again. (request id: <request-id>)",
    "type": "invalid_request_error",
    "code": "invalid_image_url"
  }
}
```

An image URL in your request answers 404 or 410, or its host name does not exist. The answer is the same with and without `stream`. A request in the Anthropic format gets the same `type` and `message` in the Anthropic error envelope, which has no `code`.

**Solutions:**
1. Open the URL without signing in, and check that it returns the image
2. Send the image as base64 instead
3. Do not retry with the same URL. The same request gets the same answer

### Model parameter errors

When a model rejects a parameter or a value in your request, the 400 response carries the model's own sentence as the `message`, followed by ` (request id: <id>)`. The `type` and `code` are the ones the model returned. Any model name in the message is the model id you sent.

```json
{
  "error": {
    "message": "Unsupported value: 'reasoning_effort' does not support 'max' with this model. Supported values are: 'none', 'low', 'medium', 'high', and 'xhigh'. (request id: <request-id>)",
    "type": "invalid_request_error",
    "code": "unsupported_value"
  }
}
```

| Code | What to change |
|------|----------------|
| `missing_required_parameter` | Add the parameter the message names, for example `tools[0].name`. |
| `unsupported_value` | Replace the value with one of the supported values the message lists. |
| `invalid_value` | Replace the value with one the message lists as valid. |
| `unsupported_parameter` | Remove the parameter the message names, for example `max_tokens`, or use the one the message suggests. |
| `unknown_parameter` | Remove the field the message names, for example `messages[0].content[0].cache_control`. |
| `invalid_type` | Send the field that `param` names with the type the message gives, for example a number for `temperature`. |
| `integer_below_min_value`, `integer_above_max_value` | Use a number inside the bound the message gives, for example at least 16 for `max_output_tokens`. |
| `invalid_json_schema` | Correct the schema where the message points, for example add `"additionalProperties": false` to an object in a strict schema. |
| `invalid_function_parameters` | Correct the `parameters` schema of the tool that the message names. |

On `/v1/chat/completions`, `/v1/completions` and `/v1/responses`, `param` names the parameter the model refused. It is `null` when the error names none.

On an OpenAI model, a `service_tier` value that OpenAI does not document gets a 400 with the code `invalid_value`. The message lists the valid values.

Only messages of the documented shapes, about parameters in your own request body, are passed through in this form. Any other model error keeps the generic message for its status code.

The same rule applies to requests in the Anthropic format: when a Claude model rejects a parameter of your request with one of the documented validation sentences, the 400 response carries that sentence with `type` `invalid_request_error`, and any model name in it is the model id you sent. The request id is in the top-level `request_id` field.

```json
{
  "type": "error",
  "error": {
    "type": "invalid_request_error",
    "message": "max_tokens: 200000 > 64000, which is the maximum allowed number of output tokens for claude-haiku-4.5"
  },
  "request_id": "<request-id>"
}
```

**Solutions:**
1. Use one of the supported values the message lists
2. Or remove the parameter from the request

### Streamed requests that are refused

A chat completion with `stream: true` can be refused after the provider has accepted it but before it writes any output, for example because the prompt is not valid for the model. The answer is then an HTTP 400 with a JSON body, the same as for a request without `stream`. It is not a 200 stream that ends with an error.

```json
{
  "error": {
    "message": "the upstream provider rejected the request (request id: <request-id>)",
    "type": "invalid_request_error",
    "code": "invalid_prompt"
  }
}
```

The `code` is present when the provider named a known reason. Check the HTTP status before you read the body as a stream; the OpenAI SDKs do this and raise `BadRequestError`.

**Solutions:**
1. Change the request. The same request gets the same answer, so a retry does not help
2. If the request looks right to you, contact support with the request id

---

## Rate Limit Errors (429)

### `rate_limit_exceeded`

```json
{
  "error": {
    "message": "Rate limit exceeded. Please wait before making more requests.",
    "type": "rate_limit_error",
    "code": "rate_limit_exceeded"
  }
}
```

**Response Headers:**
```
X-RateLimit-Limit: 1500
X-RateLimit-Remaining: 0
X-RateLimit-Reset: 1703894400
Retry-After: 45
```

**Solutions:**
1. Wait for `Retry-After` seconds
2. Implement exponential backoff
3. Reduce request frequency
4. Upgrade plan for higher limits

---

### `SUBSCRIPTION_QUOTA_EXHAUSTED`

The plan allowance left in this cycle does not cover the request, and PAYG fallback is off. Retrying does not help before the allowance resets.

```json
{
  "error": {
    "code": "SUBSCRIPTION_QUOTA_EXHAUSTED",
    "message": "Plan allowance used up for this cycle. Model gpt-5.4 requires 0.80 of plan allowance, but only 0.60 remaining; it resets at 2027-01-15T09:00:00Z",
    "details": {
      "cycle_resets_at": "2027-01-15T09:00:00Z",
      "multiplier": 0.8,
      "quota_required": 0.8,
      "quota_remaining": 0.6,
      "payg_fallback": false,
      "action": "Wait for cycle reset, enable PAYG fallback, or upgrade your plan"
    }
  }
}
```

**Solutions:**
1. Enable [PAYG fallback](/billing/payg#payg-fallback-for-subscriptions)
2. Upgrade the plan
3. Wait for the allowance reset

### `api_key_rpm_limit_exceeded`

```json
{
  "error": {
    "message": "This API key has reached its limit of 60 requests per minute. Retry after 12 seconds, or raise the limit in the key's settings.",
    "type": "rate_limit_error",
    "code": "api_key_rpm_limit_exceeded"
  }
}
```

**Causes:**
- The key has a **Requests per minute** limit and has started that many requests in the last minute

**Solutions:**
1. Wait for `Retry-After` seconds
2. Spread requests across several keys
3. Raise or remove the limit in the key's settings

### `api_key_spend_limit_exceeded`

```json
{
  "error": {
    "message": "This API key has reached its spend limit of US$5.00 per day, counting spend since the limit was set, which resets at 00:00 UTC. Retry after 3600 seconds, or raise the limit in the key's settings.",
    "type": "rate_limit_error",
    "code": "api_key_spend_limit_exceeded"
  }
}
```

**Causes:**
- The key has reached its **Spend limit per day** (resets at 00:00 UTC) or **Spend limit per week** (resets Monday 00:00 UTC)

**Solutions:**
1. Wait until the reset time. `Retry-After` is the number of seconds left
2. Raise or remove the limit in the key's settings

See [Per-Key Limits and Budget Blocks](/billing/per-key-limits) for every limit a key can carry.

### `upstream_capacity_limited`

```json
{
  "error": {
    "message": "This model is at capacity right now. Please retry shortly.",
    "type": "rate_limit_error",
    "code": "upstream_capacity_limited"
  }
}
```

**Causes:**
- Every route serving the model is at its request capacity for the moment. The request was not sent to any model and is not billed

**Solutions:**
1. Wait for `Retry-After` seconds, then retry
2. Spread bursts of requests over time

---

## Server Errors (5xx)

### `internal_error` (500)

```json
{
  "error": {
    "message": "An internal server error occurred",
    "type": "server_error",
    "code": "internal_error"
  }
}
```

**Solutions:**
1. Retry the request
2. Check status page
3. Contact support if persistent

### `service_unavailable` (503)

```json
{
  "error": {
    "message": "Service temporarily unavailable",
    "type": "server_error",
    "code": "service_unavailable"
  }
}
```

**Solutions:**
1. Wait a few minutes
2. Check status page
3. Retry with exponential backoff

### `model_overloaded` (503)

```json
{
  "error": {
    "message": "The model is currently overloaded",
    "type": "server_error",
    "code": "model_overloaded"
  }
}
```

**Solutions:**
1. Use fallback models
2. Retry after a delay
3. Try a different model

### `model_capacity_exhausted` (503)

```json
{
  "error": {
    "message": "This model has reached its capacity for now. Please retry after the time indicated by the Retry-After header.",
    "type": "api_error",
    "code": "model_capacity_exhausted"
  }
}
```

**Causes:**
- The model has no capacity left on any of its routes for now. The request was not sent to any model and is not billed

**Solutions:**
1. Retry after the `Retry-After` header's number of seconds, which can be longer than for a `429`
2. Use a fallback model in the meantime

### `server_overloaded` (503)

```json
{
  "error": {
    "message": "server is at capacity, retry after 3 s (reason: inflight) (request id: <request-id>)",
    "type": "overloaded_error",
    "code": "server_overloaded",
    "reason": "inflight"
  }
}
```

**Causes:**
- The server that took the request was at its limit for a moment. The request was refused before any model was called and is not billed

**Solutions:**
1. Retry after the `Retry-After` header's number of seconds, from 1 to 5
2. If it keeps happening, contact support with the request id

This answer has the same shape on every model endpoint, including the Messages API.

### Capacity errors in the Anthropic format

For requests in the Anthropic format, the two capacity errors use the Anthropic error envelope: `upstream_capacity_limited` is a 429 with `type` `rate_limit_error`, and `model_capacity_exhausted` is a 503 with `type` `overloaded_error`. Both carry the `Retry-After` header and name their code in `error.details.error_code`, so a client can tell them apart from an overload reported by the model itself.

```json
{
  "type": "error",
  "error": {
    "type": "overloaded_error",
    "message": "This model has reached its capacity for now. Please retry after the time indicated by the Retry-After header.",
    "details": {
      "error_code": "model_capacity_exhausted"
    }
  },
  "request_id": "<request-id>"
}
```

### `upstream_error` (502)

```json
{
  "error": {
    "message": "Error communicating with upstream provider",
    "type": "server_error",
    "code": "upstream_error"
  }
}
```

**Solutions:**
1. Retry the request
2. Enable fallback models
3. Check provider status

---

## Model-Specific Errors

### `content_policy_violation`

```json
{
  "error": {
    "message": "Content violates usage policies",
    "type": "content_policy_error",
    "code": "content_policy_violation"
  }
}
```

**Solution:**
Review and modify your prompt to comply with usage policies.

### `output_length_exceeded`

```json
{
  "error": {
    "message": "Output exceeds maximum length",
    "type": "invalid_request_error",
    "code": "output_length_exceeded"
  }
}
```

**Solution:**
Set a lower `max_tokens` value or request shorter responses.

---

## Error Handling Best Practices

### Python Example

```python
from openai import OpenAI, APIError, RateLimitError, AuthenticationError

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="https://api.apertis.ai/v1"
)

try:
    response = client.chat.completions.create(
        model="gpt-6-sol",
        messages=[{"role": "user", "content": "Hello"}]
    )
except AuthenticationError as e:
    print(f"Authentication failed: {e}")
    # Check API key
except RateLimitError as e:
    print(f"Rate limited: {e}")
    # Implement retry with backoff
except APIError as e:
    print(f"API error: {e.status_code} - {e.message}")
    # Handle other errors
```

### Node.js Example

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: 'sk-your-api-key',
  baseURL: 'https://api.apertis.ai/v1'
});

try {
  const response = await client.chat.completions.create({
    model: 'gpt-6-sol',
    messages: [{ role: 'user', content: 'Hello' }]
  });
} catch (error) {
  if (error.status === 401) {
    console.error('Authentication failed');
  } else if (error.status === 429) {
    console.error('Rate limited, retrying...');
  } else if (error.status >= 500) {
    console.error('Server error, please retry');
  } else {
    console.error(`Error: ${error.message}`);
  }
}
```

### Retry with Exponential Backoff

```python
import time
import random

def make_request_with_retry(func, max_retries=5):
    for attempt in range(max_retries):
        try:
            return func()
        except RateLimitError:
            if attempt == max_retries - 1:
                raise
            wait_time = (2 ** attempt) + random.uniform(0, 1)
            time.sleep(wait_time)
        except APIError as e:
            if e.status_code >= 500 and attempt < max_retries - 1:
                time.sleep(2 ** attempt)
                continue
            raise
```

---

## Related Topics

- [Troubleshooting](/help/troubleshooting) - Common issues and solutions
- [Rate Limits](/billing/rate-limits) - Understanding rate limits
- [API Keys](/authentication/api-keys) - API key management
