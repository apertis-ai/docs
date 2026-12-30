---
title: "Subscription Plans"
---

# Subscription Plans

Apertis offers flexible subscription plans designed to meet different usage needs. Choose the plan that best fits your requirements.

## Available Plans

### Plan Comparison

| Feature | Lite | Pro | Max |
|---------|------|-----|-----|
| Monthly Allowance | Basic | Standard | Premium |
| Model Access | Lite + Free models | Pro + Lite + Free models | All models |
| Priority Support | - | Email | Priority |
| PAYG Fallback | Optional | Optional | Optional |
| Billing Cycles | Monthly, Quarterly, Yearly | Monthly, Quarterly, Yearly | Monthly, Quarterly, Yearly |

### Billing Cycles

All plans are available with three billing cycle options:

| Cycle | Discount | Best For |
|-------|----------|----------|
| **Monthly** | Standard price | Flexibility, testing |
| **Quarterly** | ~10% savings | Regular usage |
| **Yearly** | ~20% savings | Long-term commitment |

## Plan Allowance

### How the Allowance Works

Each subscription includes a monthly allowance, counted in request units, that resets at the start of each billing cycle:

```
Cycle Start → Use Allowance → Cycle End → Allowance Reset
     ↓                         ↓
  Full Allowance          New Cycle Begins
```

### How Billing Works

Every API request consumes a **fixed number of allowance units** based on the model's **multiplier rate** — regardless of how many tokens you use:

```
Allowance Used per Request = Model Rate (fixed multiplier)
```

Each request deducts the model's rate from your monthly allowance — whether the response is 10 tokens or 10,000 tokens. Higher-tier plans offer lower rates, giving you more usage per unit of allowance.

<aside class="admonition admonition-tip">
<p class="admonition-title">Tip</p>

This is different from PAYG (Pay-As-You-Go), which charges per token. Subscription billing is simpler: one request = one fixed allowance deduction.

</aside>

### Free Models

Every plan includes a selection of models that consume **no allowance** — typically fast, lightweight models suited to high-volume or everyday tasks. Because this lineup changes over time, we don't list specific models here. See the [Subscribe page](https://apertis.ai/subscribe) for the models currently available free on your plan.

### Model Rates by Plan

Each model has a different rate depending on your plan. Higher-tier plans offer lower rates, giving you more usage per unit of allowance. For the full model list and up-to-date rates, see the [Subscribe page](https://apertis.ai/subscribe).

You can also query the current rates programmatically using the [Models API](/api/utilities/models) with your subscription key — the response includes a `multiplier` field for each model.

<aside class="admonition admonition-tip">
<p class="admonition-title">Coding Tools</p>

When using coding tools such as Claude Code, Roo Code, Cline, Kilo Code, OpenCode, Pi, Hermes Agent, Crush, or Goose, use the same model IDs as in the API (e.g., `claude-opus-5.6`). The same plan allowance and rates apply. Claude model IDs with the `code:` prefix no longer work. See the [Claude Code guide](/installation/claude-code#coding-model-ids) for details.

</aside>

### Estimated Uses per Month

You can estimate how many requests you get per month by dividing your plan's allowance by the model rate:

```
Estimated Uses = Monthly Allowance ÷ Model Rate
```

<aside class="admonition admonition-note">
<p class="admonition-title">Note</p>

In practice, most users mix models — using cheaper models for simple tasks and premium models for complex ones.

</aside>

## PAYG (Pay-As-You-Go) Fallback

### What is PAYG Fallback?

When your subscription allowance is exhausted, PAYG fallback (**On-demand usage** in the dashboard) allows you to continue using the API by charging your account's credits:

```
Subscription Allowance Exhausted → PAYG Kicks In → Continue Using API
```

### Configuring PAYG

Open [**Usage & Limits**](https://apertis.ai/setting?tab=usage) and turn on **On-demand usage**. It starts once you enter a limit and save it.

| Setting | Description |
|---------|-------------|
| **Enable/Disable** | Toggle PAYG fallback on or off |
| **Spending Limit** | Maximum PAYG spending per cycle |
| **Current Spent** | PAYG amount used this cycle |

### PAYG Spending Limits

Set a spending limit to control costs:

```
Example: Spending Limit = $50/month

If the subscription allowance runs out:
- PAYG activates
- Maximum $50 additional spending allowed
- After $50, requests will be rejected until next cycle
```

## Subscription Lifecycle

### Subscription Status

| Status | Description |
|--------|-------------|
| **Active** | Subscription is current and usable |
| **Suspended** | Temporarily paused (payment issue or manual) |
| **Cancelled** | Will end at period end |
| **Expired** | Subscription has ended |

### Cycle Reset

At the start of each billing cycle:

1. Allowance is reset to your plan's limit
2. PAYG spending counter resets to zero
3. Usage history is preserved for reporting

If your cycle resets while a request is still running, that request still settles at its actual cost, and is not charged if it fails. It does not count against the new cycle.

### Payment Failure Handling

If a payment fails:

1. **Suspension**: Requests on the plan are paused right away
2. **Retry**: The charge is tried again. Update your payment method under [**Subscription**](https://apertis.ai/setting?tab=plan) so the next try goes through
3. **Recovery**: The plan works again as soon as a payment succeeds

## Managing Your Subscription

### Viewing Subscription Status

Access your subscription details via **Billing** → **Subscription** ([direct link](https://apertis.ai/setting?tab=plan)):

- Current plan and billing cycle
- Allowance usage (used / limit)
- Next billing date
- Payment history

### Changing Plans

You can upgrade or downgrade your plan at any time:

**Upgrading:**
- Takes effect immediately
- Allowance is prorated for the remaining period
- Additional allowance added instantly

**Downgrading:**
- Takes effect at next billing cycle
- Current allowance remains until cycle ends

### Cancelling Subscription

To cancel your subscription:

1. Open [**Subscription**](https://apertis.ai/setting?tab=plan)
2. Click **Cancel plan** and confirm

The plan stops renewing and stays active until the end of the period you paid for.

<aside class="admonition admonition-note">
<p class="admonition-title">Note</p>

After cancellation, your subscription API key will stop working at the end of the billing period.

</aside>

## Subscription vs. PAYG-Only

### When to Use Subscription

- **Predictable usage**: You know your monthly needs
- **Cost savings**: Subscriptions offer better rates than pure PAYG
- **Budget planning**: Fixed monthly costs
- **Consistent access**: No need to top up credits

### When to Use PAYG-Only

- **Variable usage**: Usage fluctuates significantly
- **Testing phase**: Evaluating the platform
- **Low volume**: Occasional API calls
- **No commitment**: Flexibility over savings

### Auto Top-up

Enable automatic credits top-up to ensure uninterrupted service:

| Setting | Description |
|---------|-------------|
| **Enable** | Turn on auto top-up |
| **Threshold** | Credits level that triggers top-up |
| **Amount** | Amount to add when triggered |
| **Payment Method** | Card to charge |

```
Example:
Threshold: $10
Amount: $50

When credits drop below $10 → Automatically charge $50 to your card
```

## Dedicated Subscription Token

Each subscription comes with a dedicated API token:

- **Format**: `sk-sub_apx_` and 46 characters
- **Auto-sync**: Allowance automatically synced with subscription
- **Cycle Reset**: Token allowance resets with billing cycle
- **Separate from Regular Tokens**: Managed independently

### Finding Your Subscription Token

After subscribing, open [**API Keys**](https://apertis.ai/setting?tab=keys). Your subscription key (`sk-sub_apx_...`) is at the top of the page. Click **Copy plan key** to copy it.

### Using Your Subscription Token

```python
from openai import OpenAI

client = OpenAI(
    api_key="sk-sub_apx_your-subscription-key",
    base_url="https://api.apertis.ai/v1"
)

# Allowance is tracked against your subscription
response = client.chat.completions.create(
    model="claude-sonnet-5.6",
    messages=[{"role": "user", "content": "Hello!"}]
)
```

### Viewing Available Models

Use your subscription token to query which models are available in your plan:

```python
# List all models in your plan
models = client.models.list()
for model in models:
    print(model.id)
```

The `/v1/models` endpoint returns only models included in your current plan, along with extra fields like `multiplier` (allowance cost) and `tier` (model origin). See [Models API](/api/utilities/models) for details.

## FAQ

### What happens when my allowance runs out?

- **With PAYG enabled**: API continues working, charged to your credits. If the credits cannot pay for the request, the API returns `402` with the code [`PAYG_INSUFFICIENT_BALANCE`](/help/error-codes#payg_insufficient_balance)
- **Without PAYG**: API returns `429` with the code [`SUBSCRIPTION_QUOTA_EXHAUSTED`](/help/error-codes#subscription_quota_exhausted) until the allowance resets

A request that needs exactly the allowance you have left is still served. The first time in a billing cycle that a request is refused with one of these codes while some allowance is left, we email you what is left and what the request needs. No email is sent when auto top-up has already started, or when email notifications are off.

### Can I change my billing cycle?

Yes, you can switch between monthly, quarterly, and yearly at renewal time.

### Is there a free trial?

Contact support for trial options and promotional offers.

### Can I get a refund?

Subscription payments (initial purchases, renewals and upgrades) are non-refundable under the [Refund Policy](https://apertis.ai/refund), and there is no general refund window. Cancel any time in Settings to stop the next renewal; your plan stays active until the end of the period you paid for. Requests the policy still allows, such as a duplicate charge, an unauthorized payment or rights under local law, are reviewed: contact support at hi@apertis.ai.

## Related Topics

- [API Keys](/authentication/api-keys) - Manage your API keys
- [Rate Limits](/billing/rate-limits) - Understand request limits
- [Troubleshooting](/help/troubleshooting) - Common issues and solutions
