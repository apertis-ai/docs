---
title: "Pay-As-You-Go (PAYG)"
---

# Pay-As-You-Go (PAYG)

Pay-As-You-Go allows you to use the Apertis API without a subscription by paying for what you use. This guide explains how PAYG works and how to manage it effectively.

## Overview

PAYG is a flexible billing model where you:

1. **Add funds** to your account's credits
2. **Use the API** as needed
3. **Pay per usage** based on actual consumption

```
Add Funds → Make Requests → Deduct from Credits → Top Up When Low
```

## PAYG vs. Subscription

| Feature | PAYG | Subscription |
|---------|------|--------------|
| Commitment | None | Monthly/Yearly |
| Pricing | Standard rates | Discounted rates |
| Allowance Reset | Never (credits-based) | Monthly cycle |
| Best For | Variable usage | Predictable usage |
| Minimum top-up | $15 (card) | Plan price |

### When to Use PAYG

- **Testing phase** - Evaluating the platform
- **Sporadic usage** - Occasional API calls
- **Unpredictable volume** - Usage varies significantly
- **Budget flexibility** - Pay only for what you use

### When to Use Subscription

- **Regular usage** - Consistent monthly volume
- **Cost savings** - Lower per-token rates
- **Budgeting** - Fixed monthly costs
- **High volume** - Heavy API usage

## Adding Funds

### Payment Methods

| Method | Availability | Processing |
|--------|--------------|------------|
| Credit/Debit Card | Global | Instant |
| Alipay | Customers in China | Instant |
| WeChat Pay | Customers in China | Instant |

All payments are securely processed through **Stripe**.

### Top-Up Process

1. Log in to [Dashboard](https://apertis.ai/login)
2. Go to **Billing** → **Add Funds**
3. Select amount
4. Choose payment method
5. Complete payment

To protect accounts from card fraud, repeated top-up attempts in a short time can be paused. New accounts also start with a lower limit on how much they can add in 24 hours. A paused attempt returns HTTP `429` with a `Retry-After` header, and the dashboard shows when you can try again. If you think it is a mistake, or need a higher limit, contact support.

### Minimum Top-Up

| Method | Minimum |
|--------|---------|
| Credit Card | $15 |

## PAYG Pricing

PAYG uses standard pricing per token based on the model used. For current model pricing, please visit the [Models page](https://apertis.ai/models).

### Cost Calculation

```
Cost = (Input Tokens × Input Rate) + (Output Tokens × Output Rate)
```

### Failed and Interrupted Requests

Whether a request that fails, is cut off or is abandoned is billed depends on whether the model provider may have billed it:

- **Not billed:** the provider refused the request or could not be reached before accepting it, for example an error response before any output that reports no usage.
- **Billed:** the provider accepted the request and then it ended early: a stream cut off mid-way, a background response that expired, or a client that disconnected after the request was sent. You pay for the usage the provider reports.
- **Billed after an error with usage:** on a pay-as-you-go Chat Completions request that does not stream, the provider can end its answer with an error and still report usage. You pay for that usage. If a retry then answers, you pay for the retry as well; a model priced per request is charged once per request.
- **Billed as an estimate:** when the provider accepted the request but reported no usage, the charge is an estimate based on the request's input and any output already delivered. The Logs page marks it "Billed: an estimate of the usage, as the provider reported none".

If you think a charge is wrong, contact support with the request id from the Logs page.

## Non-token charges

Files API storage is free within its limits, see [Files](/api/files#limits).

## PAYG Fallback for Subscriptions

Subscription users can enable PAYG as a fallback for requests that the subscription allowance no longer covers.

### How It Works

```
Request → Check Subscription Allowance
              ↓
         Covers the Model Rate? → Yes → Deduct Model Rate from Allowance (per-request)
              ↓ No
         PAYG Enabled? → Yes → Use the Allowance Left, Charge the Rest per Token (from credits)
              ↓ No
         Return 429 Error
```

<aside class="admonition admonition-note">
<p class="admonition-title">Note</p>

One request can be paid from both. When some allowance is left but less than the model's rate, the request uses up that allowance, and your credits pay the uncovered share of its PAYG per-token price. Once no allowance is left, your credits pay in full for each request that needs it.

</aside>

### Enabling PAYG Fallback

1. Open [**Usage & Limits**](https://apertis.ai/setting?tab=usage)
2. Turn on **On-demand usage**
3. Enter a limit in US dollars, up to your credit balance, and save. It is not on before you save a limit

### Spending Limits

Set a maximum PAYG spending per billing cycle:

| Setting | Effect |
|---------|--------|
| $50/cycle | Max $50 PAYG per month |
| Off | Requests are refused once the allowance is used up |

### Billing Mode Switch

Subscription and PAYG use different billing models:

| Billing Mode | How It Charges |
|-------------|----------------|
| **Subscription** | Fixed allowance per request (model rate × 1) |
| **PAYG** | Per token (input tokens × input rate + output tokens × output rate) |

With PAYG enabled, the request that uses up your allowance can be split between the two. For example, with 0.5 allowance units left and a model rate of 2, the allowance covers 25% of the request and your credits pay 75% of its PAYG per-token price. After that, every request that needs allowance is charged entirely through PAYG per-token pricing until the allowance resets.

## Auto Top-Up

Automatically add funds when your credits drop below a threshold.

### Configuration

| Setting | Description |
|---------|-------------|
| **Enable** | Turn on auto top-up |
| **Threshold** | Credits level to trigger |
| **Amount** | Amount to add each time |
| **Payment Method** | Card to charge |
| **Monthly limit** | Most that auto top-up may charge in one calendar month (UTC). When you first turn auto top-up on, an empty field means 10 times the amount to add; enter 0 for no limit. At 80% of the limit, counting completed charges, you get one email that month. At the limit, auto top-up stops until the 1st of the next month. |

### Example Setup

```
Threshold: $10
Amount: $50

When credits drop below $10:
→ Automatically charge $50 to saved card
→ New credits: current + $50
```

### Setting Up Auto Top-Up

1. Go to **Billing** → **Payment Methods**
2. Add or select a payment method
3. Go to **Auto Top-Up** settings
4. Enable and configure threshold/amount
5. Save

### Best Practices

| Scenario | Threshold | Amount |
|----------|-----------|--------|
| Light usage | $5 | $20 |
| Regular usage | $20 | $50 |
| Heavy usage | $50 | $100 |
| Production | $100 | $200 |

## Monitoring PAYG Usage

### Dashboard Views

- **Credits Overview** - Current credits and recent transactions
- **Usage Graph** - Daily/weekly/monthly spending trends
- **Transaction History** - Detailed transaction log

### API Access

Check credits programmatically:

```python
import requests

response = requests.get(
    "https://api.apertis.ai/v1/dashboard/billing/credits",
    headers={"Authorization": "Bearer sk-your-api-key"}
)

credits = response.json()
account_credits = credits["payg"]["account_credits"]
print(f"Current credits: ${account_credits:.2f} USD")
```

## Low Credits Handling

### Warning Levels

| Credits | Status | Recommendation |
|---------|--------|----------------|
| > $20 | Normal | Continue usage |
| $10-20 | Low | Consider top-up |
| $5-10 | Warning | Top up soon |
| < $5 | Critical | Top up immediately |

### When Credits Are Exhausted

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

### Recovery Steps

1. **Immediate**: Add funds via dashboard
2. **Prevention**: Enable auto top-up
3. **Monitoring**: Set up low credits alerts

## PAYG for Teams

### Shared Credits

Team accounts share common credits:

- All team members use the same credits
- Usage is tracked per API key
- Billing goes to account owner

### Per-Key Limits

Control spending per team member:

1. Create separate API keys for each member
2. Set credit limits on each key
3. Monitor usage per key

## Cost Optimization

### Model Selection

Choose cost-effective models for your use case:

| Use Case | Recommended | Cost |
|----------|-------------|------|
| Simple chat and general tasks | GPT-5.4 Mini | $ |
| Complex reasoning | GPT-6 Sol | $$ |
| Long context | Claude Sonnet 5.6 | $$ |

### Prompt Optimization

Reduce costs by optimizing prompts:

```python
# Expensive: Long, verbose prompt
prompt = """
I would like you to help me with the following task.
Please read the text below carefully and provide
a detailed summary of the main points...
"""

# Cheaper: Concise prompt
prompt = "Summarize the key points:"
```

### Caching Strategy

Implement caching for repeated queries:

```python
import hashlib
from functools import lru_cache

@lru_cache(maxsize=1000)
def cached_completion(prompt_hash):
    # Only calls API if not cached
    return client.chat.completions.create(...)
```

### Set Max Tokens

Limit response length to control costs:

```python
response = client.chat.completions.create(
    model="gpt-6-sol",
    messages=[...],
    max_tokens=500  # Limit output length
)
```

## Billing Statements

### Viewing Statements

1. Go to **Billing** → **Statements**
2. Select month
3. View or download PDF

### Statement Contents

- Beginning credits
- Top-ups during period
- Usage breakdown by model
- Ending credits
- Transaction details

## Refunds

### Refund Policy

- Unused credits are generally non-refundable, except for card top-ups refunded under the self-serve rules below
- Contact support for exceptional circumstances
- Refunds processed to original payment method
- Everything else stays as the [Refund Policy](https://apertis.ai/refund) says

### Self-Serve Refund of Unused Credit

From December 3, 2026, for 7 days (168 hours) after paying for an API credit top-up by card, manual or automatic, you can refund the credit you have not used. Request it yourself from the Billing page of your account. For an organization's credits, a member who can manage the organization's billing can request it.

- The refund is the cash you actually paid for that top-up, less the credit used since, valued at list price (US$1 of credit for US$1), and never more than you paid
- It goes back to the card that paid
- Bonus credit and discounts do not increase it, and promotional credit granted with that top-up is removed
- Turn off automatic top-up before requesting
- Not covered: top-ups paid before December 3, 2026; bank transfer or any non-card method; a payment under dispute; subscription payments
- After three such refunds in 30 days, further requests are reviewed instead of refunded at once

### Requesting a Refund

1. Contact support at hi@apertis.ai
2. Provide account email and reason
3. Allow 5-7 business days for review

## FAQ

### Can I switch from PAYG to subscription?

Yes, you can subscribe at any time. Your PAYG credits remain available for fallback usage.

### What happens to unused PAYG credits?

Credits never expire and remain available until used.

### Can I get invoices for PAYG purchases?

Yes, invoices are available in the Billing section for all top-ups.

### Is there a minimum amount of credits required?

A card top-up is at least $15. You do not have to keep a minimum amount of credits in your account, but we recommend maintaining at least $5 for uninterrupted service.

## Related Topics

- [Subscription Plans](/billing/subscription-plans) - Compare with subscriptions
- [Credits and Usage Limits](/billing/quota-management) - Understanding credits
- [Rate Limits](/billing/rate-limits) - Request limits
- [API Keys](/authentication/api-keys) - Key management
