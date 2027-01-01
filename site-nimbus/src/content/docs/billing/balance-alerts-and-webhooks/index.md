---
title: "Low Credits Alerts and Webhooks"
---

# Low Credits Alerts and Webhooks

Apertis can tell you when your credits run low, by email and by a signed webhook to your own application or a Slack channel. Both use the same alert threshold. Webhooks can also tell you when a key hits a limit, when a key's spend looks unusual, when a model is deprecated or its price changes, and when a [video job](/api/audio-video/video) ends.

## Set the alert threshold

In the dashboard, open **Settings → Preferences → Low credits alert**. Turn the alert on and choose a threshold in US dollars.

An alert fires once, when a request moves your credits from above the threshold to at or below it. It fires again only after your credits have gone back above the threshold (for example, after you add credits) and then crosses it again.

## Email alerts

When email notifications are on, the alert email shows your current credits and your threshold. Its **Add credits** button opens the credits page in your dashboard.

To stop alert emails, turn off email notifications in **Preferences** or use the unsubscribe link in the email. An unsubscribe link works for one year. An older link, or one in an email sent before December 30, 2026, asks you to sign in and change the preference. Webhooks keep working either way.

## Webhooks

Add a webhook endpoint to receive events in your own system, such as an auto top-up script or an on-call pager, or post them to a Slack channel.

### Add an endpoint

1. Open **Settings → Preferences → Webhooks** and select **Add endpoint**.
2. Keep **Webhook** selected and enter a public `https://` URL. URLs that resolve to private, loopback, link-local or cloud-metadata addresses are refused.
3. Choose the events to send. `balance.low` is selected by default.
4. Copy the **signing secret** (`whsec_…`). It is shown only once. If you lose it, rotate the secret to get a new one.
5. Select **Send test event** to confirm your endpoint answers.

You can have up to 5 endpoints. An endpoint created before event selection existed receives `balance.low` only.

### Send events to Slack

1. In Slack, create an [incoming webhook](https://api.slack.com/messaging/webhooks) for the channel. Its URL starts with `https://hooks.slack.com/services/`.
2. In **Add endpoint**, select **Slack**, paste that URL and choose the events.

Treat the Slack URL like a password: anyone who has it can post to your channel. Apertis stores it encrypted and afterwards shows only `https://hooks.slack.com/services/********`. Each event is posted as a one-line message, such as `Apertis balance.low: credits are US$4.82, below the US$5.00 threshold`. Slack endpoints have no signing secret; retries, deliveries and resends work as for webhooks.

### Events

| Type | Sent when |
|------|-----------|
| `balance.low` | Your credits crossed your alert threshold. |
| `key.limit_reached` | A key was refused because it has no credits left (at most once per key per UTC day), reached its hourly, daily or weekly spend cap (at most once per key per UTC hour, UTC day or ISO week), or reached its requests-per-minute limit (at most once per key per UTC hour). |
| `key.spend_spike` | A key's spend looks unusual against its own history (at most once per key per UTC hour). |
| `model.deprecated` | A listed model got a deprecation date. |
| `model.price_changed` | A listed price of a model changed. A newly listed model sends nothing. |
| `video.completed` | A video job you started finished. |
| `video.failed` | A video job you started failed. |
| `webhook.test` | You sent a test event from the dashboard. |

Every event is a JSON `POST` with this shape:

```json
{
  "id": "evt_3f9a1c0d2b7e4a5f6c8d9e0a",
  "type": "balance.low",
  "created": 1764057600,
  "data": {
    "user_id": 1234,
    "balance_usd": 4.82,
    "threshold_usd": 5,
    "currency": "USD",
    "add_credits_url": "https://apertis.ai/setting?tab=credits"
  }
}
```

| Field | Description |
|-------|-------------|
| `id` | Unique event id. Use it to ignore duplicates. |
| `type` | Event type. |
| `created` | When the event happened, in Unix seconds. |
| `data.user_id` | Your Apertis account id. |
| `data.balance_usd` | Credits right after the request that crossed the threshold. |
| `data.threshold_usd` | Your alert threshold. |
| `data.add_credits_url` | Link to the credits page. It can carry tracking parameters. |

That table describes `balance.low`. The other events carry these `data` fields:

| Type | `data` fields |
|------|---------------|
| `key.limit_reached` | `key_id`, `key_name`, `limit` (`remain_quota`, the key's remaining credits, `hourly_spend`, `daily_spend`, `weekly_spend` or `rpm`); for the three spend caps also `limit_usd`, for `rpm` also `limit_rpm`; for all but `remain_quota` also `window_end` (RFC 3339, when the key can be used again) |
| `key.spend_spike` | `key_id`, `key_name`, `rule`, `window_spend_usd`, `baseline_peak_usd`, `contained` (whether the key was throttled for an hour) |
| `model.deprecated` | `model_id`, `deprecated_at` |
| `model.price_changed` | `model_id`, `component`, `unit`, `old_value`, `new_value`, `effective_at` (RFC 3339) |
| `video.completed`, `video.failed` | The video job as [`GET /v1/videos/{id}`](/api/audio-video/video) returns it: `id`, `object`, `model`, `status`, `progress`, `created_at`, `size`, `seconds`. A completed job adds `completed_at`, and `expires_at` when known. A failed job adds `error` with `code` and `message`. |
| `webhook.test` | `endpoint_id` |

Video events go to the endpoints of the member who started the job. Each is sent once per job. For a job billed to an organization, nothing is sent once that member can no longer use its credits.

### Headers

| Header | Value |
|--------|-------|
| `Apertis-Event-Id` | The event `id`. |
| `Apertis-Signature` | `t=<unix seconds>,v1=<hex signature>`, with a second `v1` when two secrets sign. |
| `Content-Type` | `application/json` |
| `User-Agent` | `Apertis-Webhooks/1` |

### Verify the signature

`v1` is the hex HMAC-SHA256 of `t`, a dot and the **raw request body**, keyed with your signing secret:

```
v1 = hex(HMAC_SHA256(secret, t + "." + raw_body))
```

The header can carry more than one `v1`. That happens while an endpoint has two signing secrets, each of which signs the request. Accept the request when **any** `v1` matches, and ignore names you do not know.

Verify against the raw bytes you received, before you parse the JSON. Reject a timestamp older than a few minutes, to stop replays.

**Node.js (Express)**

```javascript
import crypto from "node:crypto";
import express from "express";

const app = express();
const secret = process.env.APERTIS_WEBHOOK_SECRET;

app.post("/apertis/webhook", express.raw({ type: "application/json" }), (req, res) => {
  const header = req.get("Apertis-Signature") ?? "";
  const parts = header.split(",").map((p) => p.split("="));
  const t = parts.find(([name]) => name === "t")?.[1];
  const signatures = parts.filter(([name]) => name === "v1").map(([, value]) => value ?? "");
  const expected = crypto
    .createHmac("sha256", secret)
    .update(Buffer.concat([Buffer.from(`${t}.`), req.body]))
    .digest("hex");
  const fresh = Math.abs(Date.now() / 1000 - Number(t)) < 300;
  const valid = signatures.some(
    (value) =>
      value.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(value), Buffer.from(expected)),
  );
  if (!fresh || !valid) return res.sendStatus(400);

  const event = JSON.parse(req.body);
  // Ignore an event id you have already handled, then act on it.
  res.sendStatus(200);
});
```

**Python (Flask)**

```python
import hashlib, hmac, json, os, time
from flask import Flask, request, abort

app = Flask(__name__)
secret = os.environ["APERTIS_WEBHOOK_SECRET"].encode()

@app.post("/apertis/webhook")
def apertis_webhook():
    header = request.headers.get("Apertis-Signature", "")
    parts = [p.split("=", 1) for p in header.split(",") if "=" in p]
    t = next((value for name, value in parts if name == "t"), "0")
    signatures = [value for name, value in parts if name == "v1"]
    body = request.get_data()  # raw bytes
    expected = hmac.new(secret, t.encode() + b"." + body, hashlib.sha256).hexdigest()
    valid = any(hmac.compare_digest(expected, value) for value in signatures)
    if not valid or abs(time.time() - int(t)) > 300:
        abort(400)
    event = json.loads(body)
    # Ignore an event id you have already handled, then act on it.
    return "", 200
```

### Responses, retries and duplicates

- Answer with any `2xx` status within 10 seconds to acknowledge an event. Redirects are not followed.
- Any other answer, a timeout or a connection error is retried with exponential backoff: 1 minute, 2 minutes, 4 minutes and so on, up to 13 attempts over about 3 days. After that the delivery is marked failed.
- A `webhook.test` event is sent once and not retried.
- Each retry sends the same `id` and the same body, with a fresh signature. An event can arrive more than once, so deduplicate on `id`.
- Each endpoint in the list shows the result of its last delivery. **Deliveries** in the endpoint's menu shows each attempt's status and lets you resend any failed or delivered event. A resend uses the same `id` and body.
- Deliveries are kept for 30 days.

### Edit, rotate or remove an endpoint

Each endpoint has a menu with these actions, and a switch that turns it on or off.

**Edit** changes the URL or the events an endpoint receives. The signing secret stays the same. For a Slack endpoint, leave the URL empty to keep the current one.

**Rotate secret** replaces the signing secret right away. Deploy the new secret to your receiver at the same time. Disabling an endpoint stops new deliveries to it. Deleting an endpoint also removes its delivery history.
