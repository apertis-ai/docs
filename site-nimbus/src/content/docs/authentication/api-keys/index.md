---
title: "API Keys"
---

# API Keys

API keys are used to authenticate requests to the Apertis API. This guide explains how to obtain, manage, and secure your API keys.

## Obtaining Your API Key

### Standard API Key (PAYG)

1. **Sign up or log in** to your account at [Apertis](https://apertis.ai/login)
2. Navigate to [**API Keys**](https://apertis.ai/setting?tab=keys)
3. Click **Create New Key** to generate a new API key
4. Copy and securely store your API key - it will only be shown once

### Subscription API Key

If you have an active subscription, a dedicated API key is automatically created for you:

1. Click **My Plan** in the navbar (or go to [**Settings**](https://apertis.ai/setting?tab=keys))
2. Switch to the **API Keys** tab
3. Your subscription key (`sk-sub_apx_...`, or `sk-sub_...` for older keys) is listed with integration guides and ready to use

<aside class="admonition admonition-warning">
<p class="admonition-title">Important</p>

Your API key is displayed only once upon creation. Store it securely immediately. If you lose your key, you'll need to create a new one.

</aside>

## API Key Format

New Apertis API keys use a recognizable prefix and a built-in checksum:

```
sk-apx_<46 letters and digits>
```

| Key type | Prefix | Example shape |
| --- | --- | --- |
| Standard key | `sk-apx_` | `sk-apx_` + 46 characters |
| Subscription key | `sk-sub_apx_` | `sk-sub_apx_` + 46 characters |
| Organization key | `sk-org_apx_` | `sk-org_apx_` + 46 characters |

- **Characters**: letters and digits only (a-z, A-Z, 0-9) after the prefix
- **Checksum**: the last 6 characters are a checksum of the rest, so a mistyped or truncated key is rejected immediately, and secret scanners can recognize a leaked Apertis key with almost no false positives

<aside class="admonition admonition-info">
<p class="admonition-title">Existing keys keep working</p>

Keys created before this format (`sk-` followed by 48 characters, `sk-sub_…` and `sk-org_…` keys without `apx_`) keep authenticating exactly as before. You do not need to rotate them. A key you create or regenerate from now on uses the new format.

</aside>

Organization admin keys (`sk-admin_`) are not affected by this change.

## Using Your API Key

### Authentication Methods

Apertis supports two authentication methods:

| Method       | Header          | Example                                 |
| ------------ | --------------- | --------------------------------------- |
| Bearer Token | `Authorization` | `Authorization: Bearer sk-your-api-key` |
| API Key      | `x-api-key`     | `x-api-key: sk-your-api-key`            |

Both methods work across all endpoints. The `x-api-key` header provides compatibility with Anthropic SDKs.

### Example: Bearer Token (OpenAI SDKs)

```bash
curl https://api.apertis.ai/v1/chat/completions \
  -H "Authorization: Bearer sk-your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-5.5",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

### Example: x-api-key (Anthropic SDKs)

```bash
curl https://api.apertis.ai/v1/messages \
  -H "x-api-key: sk-your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-sonnet-4-6",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

<aside class="admonition admonition-tip">
<p class="admonition-title">Tip</p>

When both headers are provided, `Authorization` takes precedence over `x-api-key`.

</aside>

### Python Example

```python
from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="https://api.apertis.ai/v1"
)

response = client.chat.completions.create(
    model="gpt-5.5",
    messages=[{"role": "user", "content": "Hello!"}]
)

print(response.choices[0].message.content)
```

### Node.js Example

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: "sk-your-api-key",
  baseURL: "https://api.apertis.ai/v1",
});

const response = await client.chat.completions.create({
  model: "gpt-5.5",
  messages: [{ role: "user", content: "Hello!" }],
});

console.log(response.choices[0].message.content);
```

## API Key Settings

### Credit Limits

Each API key has its own credit allocation, in US dollars:

| Setting               | Description                     |
| --------------------- | ------------------------------- |
| **Remaining credits** | Available credits for API calls |
| **Used credits**      | Total amount consumed           |
| **Unlimited**         | Option to set unlimited credits |

In API fields such as `remain_quota` and `used_quota`, the same amounts are in internal units where 1,000,000 = US$1.

### Model Restrictions

You can restrict which models an API key can access:

- **All Models**: Access to all available models (default)
- **Specific Models**: Whitelist only certain models

Example: Restrict a key to only use `gpt-5.5` and `claude-sonnet-4-6`:

```
Model Whitelist: gpt-5.5, claude-sonnet-4-6
```

### IP Whitelisting (Subnet Restrictions)

For enhanced security, you can restrict API key usage to specific IP addresses or subnets:

```
Allowed IPs: 192.168.1.0/24, 10.0.0.1
```

This ensures your API key can only be used from authorized networks.

### Expiration Date

Set an expiration date for temporary or project-specific keys:

- **Never Expire**: Key remains valid indefinitely
- **Custom Date**: Key expires on a specific date

## Types of API Keys

### Standard API Keys (`sk-apx_`)

- Created manually by users
- Configurable credit limit and restrictions
- Suitable for development and production use

### Subscription API Keys (`sk-sub_apx_`)

- Automatically generated for subscription plans
- Allowance synced with subscription cycle
- Automatically reset when billing cycle renews

### Organization API Keys (`sk-org_apx_`)

- Created from an organization, usually scoped to a project
- Bill to the organization instead of only the individual user
- Can use permission modes such as **All**, **Restricted**, or **Read only**
- Are disabled when their owning member is removed from the organization

### Organization Admin Keys (`sk-admin_`)

- Created from an organization by an owner or member with admin-key permission
- Used for organization administration automation, not normal model inference traffic
- Can manage supported organization resources through Admin API workflows
- Can be limited with **All**, **Restricted**, or **Read only** permission modes
- Should be stored only in trusted server-side infrastructure

Organization keys have two views:

| View                 | Use                                                            |
| -------------------- | -------------------------------------------------------------- |
| **Project API Keys** | Keys scoped to organization projects and shared team workloads |
| **User API Keys**    | Keys tied to individual members for organization usage         |

### Organization API Keys Tab Rules

The organization **API Keys** tab separates shared project keys from member-owned user keys so billing, audit logs, and access control stay clear.

#### Project keys

Project keys are owned by the organization project, not by an individual member. Use project keys for shared workloads such as production backends, staging services, CI jobs, server-side integrations, or applications maintained by a team.

Project key behavior:

- Owners and members with API key management permission can create project keys.
- Project keys bill to the organization.
- Project keys can be restricted to a project and permission mode, such as **All**, **Restricted**, or **Read only**.
- The **Created by** column records who created the key, but the key remains project-owned.
- Disabling or deleting a project key immediately stops requests that use it.
- Project keys are the preferred choice for long-running services because they do not depend on one member's personal key lifecycle.
- Project keys can be reviewed from the organization API Keys tab or from **Manage project** on the project row.

Use a project key when:

- A service is shared by multiple people.
- The key is deployed to backend infrastructure.
- Usage should continue even if the original creator changes teams.
- You need organization-level billing and audit visibility.

#### Project service accounts

Service accounts are project-owned identities for automation. Use a service account when a backend service, worker, CI job, or integration should own the credential instead of a human member.

Service account behavior:

- A service account belongs to one project.
- Its keys bill to the organization and are scoped to that project.
- Deleting the service account disables keys owned by it.
- The audit trail identifies the service account instead of a personal user key.

Keys for short-lived tasks can carry their own limits. When an admin key creates a service account with `POST /v1/organization/projects/{project_id}/service_accounts`, the request may set:

- `remain_quota`: the key's budget, in internal units where 1,000,000 = US$1.
- `expired_time`: when the key stops working, as a Unix timestamp in seconds. It must be in the future.
- `models`: the model names the key may call.
- `spend_rate_limit_quota_per_hour`: the most the key may spend in one hour, in the same units.
- `batch`: a label for the task, 1 to 64 letters, digits, `.`, `_` or `-`.

A request that sets none of these creates the same unlimited key as before. A negative value, an expiry in the past or an unknown model name is refused with HTTP 400 before anything is created.

To stop every key of one task at once, call `POST /v1/organization/projects/{project_id}/service_accounts/revoke` with `{"batch": "<label>"}`. It deletes the active service accounts of that batch in that project and disables their keys, returns how many it revoked, and records an audit event. It covers the service accounts that exist when it runs, so if a task may still be creating keys, repeat the call until it returns 0.

#### User keys

User keys are owned by individual organization members. Use user keys for personal development, CLI usage, local testing, notebooks, or workflows where the audit trail should point directly to one member.

User key behavior:

- A user key must be created by the member who owns it.
- Organization owners cannot create user-owned secrets on behalf of another member.
- The key's effective access follows the member's organization, project, group, and role permissions.
- If the member is removed from the organization, the member's organization-scoped user keys are disabled for that organization.
- Requests made with a user key are attributed to that user in audit and usage review.

Use a user key when:

- One person is experimenting or developing locally.
- The key should stop working when that person's access is removed.
- You need user-level attribution instead of a shared service identity.

<aside class="admonition admonition-tip">
<p class="admonition-title">Tip</p>

If an owner needs a key for a shared service, create a **Project API Key**. If a member needs a personal development key, that member should create a **User API Key** from their own account context.

</aside>

### Organization Admin Keys Tab Rules

Admin keys are for organization administration automation, such as managing projects, project members, service accounts, project API keys, audit-log access, or other supported Admin API operations.

Admin key behavior:

- Admin keys use the `sk-admin_` prefix.
- The plaintext secret is shown only once.
- Read-only admin keys can inspect supported admin resources but cannot write changes.
- Restricted admin keys should grant only the scopes the automation needs.
- Revoking an admin key immediately rejects future requests using it.
- If the creating member is removed from the organization, admin access tied to that membership is revoked.
- An admin key can carry ceilings for the keys it creates: `max_remain_quota`, `max_key_lifetime_seconds`, `allowed_models` and `max_spend_rate_limit_quota_per_hour`. A service account key created under it gets the ceiling for any limit the request leaves out, and a request above a ceiling is refused with HTTP 400 `cap_exceeds_ceiling`. An admin key with ceilings cannot create another admin key whose ceilings are wider or missing.

Use an admin key when:

- A trusted backend needs to automate organization administration.
- You need CI or internal tooling to manage projects, service accounts, or project API keys.
- A human owner should not paste their personal session or user key into automation.

Do not use admin keys in browsers, mobile apps, customer devices, or model inference clients.

For organization access rules, see [Organizations, Members, Projects, Groups, and Roles](/authentication/organizations).

## Best Practices

### Security Guidelines

1. **Never expose your API key in client-side code**

   ```javascript
   // DON'T do this in frontend code
   const apiKey = "sk-your-api-key"; // Exposed to users!
   ```

2. **Use environment variables**

   ```bash
   export APERTIS_API_KEY="sk-your-api-key"
   ```

   ```python
   import os
   api_key = os.environ.get("APERTIS_API_KEY")
   ```

3. **Rotate keys regularly** - Create new keys periodically and deprecate old ones

4. **Use separate keys for different environments**
   - Development key with a limited credit limit
   - Production key with appropriate restrictions

5. **Enable IP whitelisting** for production keys when possible

### Credit Management Tips

- Monitor your usage regularly in the dashboard
- Set up alerts for low-credit warnings
- Use model restrictions to prevent unexpected costs
- Consider using subscription plans for predictable budgeting

## Managing Multiple Keys

You can create multiple API keys for different purposes:

| Use Case                | Recommended Settings                        |
| ----------------------- | ------------------------------------------- |
| Development             | Low credit limit, all models, no IP restriction |
| Production              | Higher credit limit, specific models, IP whitelist |
| Testing                 | Limited credit limit, expiration date set   |
| Third-party Integration | Minimal credit limit, specific models only  |

## Revoking API Keys

To revoke an API key:

1. Go to **API Keys** in your dashboard
2. Find the key you want to revoke
3. Click **Delete** or **Disable**

<aside class="admonition admonition-caution">
<p class="admonition-title">Caution</p>

Revoking a key is immediate and cannot be undone. Any applications using that key will stop working immediately.

</aside>

Organization API key rows also provide quick actions:

| Action               | Use                                                    |
| -------------------- | ------------------------------------------------------ |
| **Recent Activity**  | Review the selected key's last known activity metadata |
| **Edit**             | Rename the key or change permission mode               |
| **Open in Chat**     | Open Apertis Chat from the key row                     |
| **Disable / Enable** | Temporarily disable or re-enable a key                 |
| **Delete**           | Revoke the key so requests using it are rejected       |

## Troubleshooting

### Common Issues

| Error                   | Cause                            | Solution                                    |
| ----------------------- | -------------------------------- | ------------------------------------------- |
| `401 Unauthorized`      | Invalid or missing API key       | Check key is correct and included in header |
| `403 Forbidden`         | Key doesn't have access to model | Check model restrictions on your key        |
| `429 Too Many Requests` | Rate limit exceeded              | Reduce request frequency or upgrade plan    |
| `402 Payment Required`  | Credits exhausted                | Add more credits or enable PAYG fallback    |

## Related Topics

- [Subscription Plans](/billing/subscription-plans) - Learn about plan allowances and billing
- [Rate Limits](/billing/rate-limits) - Understand request limits
- [Error Codes](/help/error-codes) - Complete error reference
