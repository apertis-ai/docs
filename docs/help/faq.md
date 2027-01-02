# Frequently Asked Questions

Quick answers to common questions about the Apertis API.

## General Questions

### What is Apertis?

Apertis is a unified API platform that provides access to models from OpenAI, Anthropic, Google, and other providers through a single, OpenAI-compatible interface. Instead of managing multiple provider keys and SDKs, you can use one Apertis API key and confirm the models currently available to that key through the live catalog.

### How is Apertis different from using providers directly?

| Feature | Direct Provider | Apertis |
|---------|----------------|---------|
| API Keys | One per provider | Single unified key |
| SDK | Different per provider | Standard OpenAI SDK |
| Billing | Separate per provider | Unified billing |
| Models | Provider's models only | Live multi-provider catalog |
| Fallback | Manual implementation | Built-in |

### Is Apertis compatible with OpenAI SDK?

Yes! Apertis is fully compatible with the OpenAI SDK. You only need to change the base URL:

```python
from openai import OpenAI

client = OpenAI(
    api_key="sk-your-apertis-key",
    base_url="https://api.apertis.ai/v1"  # Only change needed
)
```

### What models are available?

Apertis provides access to a changing multi-provider catalog that includes:

- **OpenAI**: {{name:gpt}}, {{name:gpt-mini}}
- **Anthropic**: {{name:claude-opus}}, {{name:claude-sonnet}}
- **Google**: {{name:gemini-pro}}, {{name:gemini-flash}}
- **Open Source**: Llama, Mistral, and more

[View the current model catalog →](https://apertis.ai/models)

---

## Account & Authentication

### How do I get an API key?

1. [Create an Apertis account](https://apertis.ai/register) or log in.
2. Choose a [Coding Plan](https://apertis.ai/subscribe) or add [PAYG credits](https://apertis.ai/setting?tab=credits).
3. Open [**Settings → API Keys**](https://apertis.ai/setting?tab=keys).
4. Click **Create API key**, name it and choose when it expires, then store the key securely.

### I lost my API key. Can I recover it?

No, API keys are only displayed once when created. If you lose your key:

1. Open [**API Keys**](https://apertis.ai/setting?tab=keys) and choose **Rotate key** in the menu of the lost key. The new key has the same models, limits and permissions
2. Update your applications
3. The old key stops at the time you chose. Choose **Now** if someone else may have it

### How many API keys can I create?

There's no strict limit. You can create multiple keys for different:
- Environments (dev, staging, production)
- Applications
- Team members

### Can I share my API key?

We recommend creating separate keys for each user or application. This allows:
- Individual credit tracking
- Easy revocation if compromised
- Better security audit trails

---

## Billing & Pricing

### How does billing work?

Apertis offers two billing models:

1. **Subscription Plans**: Monthly allowance with fixed pricing
2. **Pay-As-You-Go (PAYG)**: Pay per token used

[Learn more about billing →](../billing/subscription-plans)

### What's the difference between subscription and PAYG?

| Aspect | Subscription | PAYG |
|--------|-------------|------|
| Commitment | Monthly/Yearly | None |
| Pricing | Discounted | Standard |
| Best for | Predictable usage | Variable usage |

### How is usage calculated?

Usage is calculated per token:

```
Cost = (Input Tokens × Input Rate) + (Output Tokens × Output Rate)
```

Different models have different rates. [View current pricing →](https://apertis.ai/models)

### Am I charged for a failed or interrupted request?

Whether a request that fails, is cut off or is abandoned is billed depends on whether the model provider may have billed it:

- **Not billed:** the provider refused the request or could not be reached before accepting it, for example an error response before any output that reports no usage.
- **Billed:** the provider accepted the request and then it ended early: a stream cut off mid-way, a background response that expired, or a client that disconnected after the request was sent. You pay for the usage the provider reports.
- **Billed after an error with usage:** on a pay-as-you-go Chat Completions request that does not stream, the provider can end its answer with an error and still report usage. You pay for that usage. If a retry then answers, you pay for the retry as well; a model priced per request is charged once per request.
- **Billed as an estimate:** when the provider accepted the request but reported no usage, the charge is an estimate based on the request's input and any output already delivered. The Logs page marks it "Billed: an estimate of the usage, as the provider reported none".

If you think a charge is wrong, contact support with the request id from the Logs page.

### What happens when I run out of credits or allowance?

- **Subscription**: Enable PAYG fallback to continue, or wait for cycle reset
- **PAYG**: Add funds to continue

### Does an unused allowance roll over?

No, the subscription allowance resets at each billing cycle and doesn't roll over.

### Can I get a refund?

From December 3, 2026, you can refund the unused credit from a card top-up yourself from the Billing page, within 7 days (168 hours) of paying. Bank transfer and other non-card payments, disputed payments and subscription payments are not covered. See the Pay As You Go billing guide and the [Refund Policy](https://apertis.ai/refund).

For other refund requests, contact support at hi@apertis.ai. There is no general refund window; requests the [Refund Policy](https://apertis.ai/refund) still allows, such as a duplicate charge, an unauthorized payment or rights under local law, are reviewed.

---

## Technical Questions

### What's the API base URL?

```
https://api.apertis.ai/v1
```

### What's the rate limit?

| Limit Type | Value |
|------------|-------|
| API requests | 1,500 per 3 minutes per IP |
| Per API key | 3,000 per minute |

[Learn more about rate limits →](../billing/rate-limits)

### Do you support streaming?

Yes! Enable streaming with `stream=True`:

```python
response = client.chat.completions.create(
    model="{{model:gpt}}",
    messages=[{"role": "user", "content": "Hello"}],
    stream=True
)

for chunk in response:
    print(chunk.choices[0].delta.content, end="")
```

### What's the maximum context length?


It depends on the model. See the [Model List](https://apertis.ai/models) or the `context_length` field of `GET /api/models`.
### Do you support function calling?

Yes, function calling is supported for compatible models:

```python
response = client.chat.completions.create(
    model="{{model:gpt}}",
    messages=[{"role": "user", "content": "What's the weather?"}],
    tools=[{
        "type": "function",
        "function": {
            "name": "get_weather",
            "parameters": {...}
        }
    }]
)
```

### Do you support vision (image input)?

Yes, for models that support it:

```python
response = client.chat.completions.create(
    model="{{model:gpt}}",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "What's in this image?"},
            {"type": "image_url", "image_url": {"url": "https://..."}}
        ]
    }]
)
```

### What audio formats are supported?

For speech-to-text: MP3, MP4, MPEG, MPGA, M4A, WAV, WebM

For text-to-speech: MP3, Opus, AAC, FLAC, WAV, PCM

---

## Integrations

### Does Apertis work with LangChain?

Yes:

```python
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(
    model="{{model:gpt}}",
    openai_api_key="sk-your-key",
    openai_api_base="https://api.apertis.ai/v1"
)
```

### Does Apertis work with Cursor/Cline/Continue?

Yes! Apertis works with all OpenAI-compatible tools:

- [Cursor Integration](../installation/cursor)
- [Cline Integration](../installation/cline)
- [Continue Integration](../installation/continue)

### Can I use Apertis with my existing OpenAI code?

Yes, just change the base URL and API key. No other code changes needed.

---

## Models & Features

### Which model should I use?

| Use Case | Recommended Model |
|----------|-------------------|
| General chat | {{name:gpt}} |
| Fast & cheap | {{name:gpt-mini}} |
| Complex reasoning | {{name:claude-opus}} |
| Long documents | {{name:claude-sonnet}} |
| Code generation | {{name:gpt}} or {{name:claude-sonnet}} |

### Are model responses the same as direct providers?

We can't confirm that every response matches what the model maker's API returns, because our published report does not compare the two. For open models, the `X-Apertis-Served-Model` and `X-Apertis-Source` response headers show which model and source answered. See the [verification report](https://apertis.ai/verification) for the dated results, and test your application with its required tools before moving it to Apertis.

### What is fallback models?

Fallback automatically switches to an alternative model if your primary model fails:

```python
response = client.chat.completions.create(
    model="{{model:gpt}}",
    messages=[...],
    extra_body={
        "fallback_models": ["{{model:claude-sonnet}}", "{{model:gemini-pro}}"]
    }
)
```

[Learn more about fallback →](/api/utilities/fallback-models)

### Is there a model playground?

No. The Apertis Playground has been retired. To try a model, send your first request with the [Quick Start](/getting-started/quick-start), or compare models in the [model catalog](https://apertis.ai/models).

---

## Security & Privacy

### Is my data secure?

Yes. We implement industry-standard security practices:
- HTTPS/TLS encryption for all connections
- API keys are encrypted at rest
- API request and response content is stored encrypted

### Do you store my prompts or responses?

Yes. The content of API requests and responses is stored encrypted, together with related request records (such as user ID, model and token counts) and encrypted backup copies. It is not deleted automatically today, including when you delete your account, and it is not used to train Apertis models. See the [Privacy Policy](https://apertis.ai/privacy) and the [Trust Center](https://apertis.ai/trust).

### Is Apertis SOC 2 compliant?

Contact support for compliance documentation and enterprise security features.

### Can I restrict API key by IP?

Yes. Create or edit a key, open **Limits & routing**, and add the ranges that may use it to **IP allowlist**. See [API key settings](/authentication/api-keys#api-key-settings).

---

## Troubleshooting

### I'm getting 401 Unauthorized

- Check your API key is correct
- Ensure the `Authorization: Bearer` format is used
- Verify the key hasn't been deleted or expired

### I'm getting 429 Too Many Requests

- You've hit the rate limit
- Wait and retry with exponential backoff
- Consider upgrading your plan for higher limits

### I'm getting 402 Payment Required

- Your credits or subscription allowance are exhausted
- Add funds (PAYG) or wait for cycle reset (subscription)
- Enable PAYG fallback for subscriptions

### My requests are slow

- Use streaming for long responses
- Check your network connection
- Some models are slower than others

[Full troubleshooting guide →](./troubleshooting)

---

## Account Management

### How do I change my email?

1. Go to **Account Settings**
2. Click **Change Email**
3. Verify the new email address

### How do I delete my account?

Go to **Settings > Security** and choose **Delete account**, then confirm in the dialog. You are asked to confirm your identity first. Deletion is permanent: your API keys stop working and your remaining credits are lost.

The account cannot be deleted yet in these cases:

- A subscription is active. Cancel it, and delete the account after it ends.
- You paid for credits by card in the last 120 days, or a payment, refund or dispute is still open.
- You are the last owner of a team organization.

### Can I download my data before I delete my account?

Yes. The **Delete account** dialog has a **Download your data first** section with two files:

- **Usage history (CSV)**: your recent requests, in the same columns as the usage export.
- **Account and API keys (CSV)**: your account details and one row per API key. Key values are never included.

Download them before you confirm. The [Privacy Policy](https://apertis.ai/privacy) says what is kept after deletion.

### Can I have multiple accounts?

We recommend using a single account with multiple API keys instead of multiple accounts.

---

## Support

### How do I contact support?

- **Email**: hi@apertis.ai
- **Dashboard**: Submit a ticket

### What are support hours?

We aim to respond within 24 hours on business days.

### Is there a status page?

Yes: [status.apertis.ai](https://status.apertis.ai)

---

## Still have questions?

- Check our [Troubleshooting Guide](./troubleshooting)
- Review [Error Codes](./error-codes)
- Contact support at hi@apertis.ai
