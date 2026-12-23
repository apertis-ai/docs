---
title: "Decisions API"
description: "Ask typed questions about a text or an image with POST /v1/decisions and get a probability, a label or a score back instead of prose."
---

# Decisions API

`POST /v1/decisions` asks a decision model one or more typed questions about a piece of state and returns typed answers: a probability, a label or a score. The answer has no prose to parse. Use it to route a ticket, gate an action or grade a case.

These models do not chat. They answer on this endpoint only, not on Chat Completions, Responses or Messages.

## Example


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-0" aria-controls="code-tabs-1-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-1" aria-controls="code-tabs-1-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-2" aria-controls="code-tabs-1-2-panel" aria-selected="false" tabindex="-1">JavaScript</button></div>
<div class="code-tabs__panel" id="code-tabs-1-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/decisions \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer <APERTIS_API_KEY>" \
    -d '{
        "model": "clef-2",
        "state": "Ticket: my card was charged twice for order 1182 and I want one charge back.",
        "questions": {
            "duplicate_charge": {
                "type": "noul",
                "instructions": "Was the customer charged twice?"
            },
            "team": {
                "type": "choice",
                "instructions": "Which team should take this ticket?",
                "criteria": {
                    "billing": "Charges, refunds and invoices.",
                    "technical": "Errors, latency and integration."
                }
            }
        }
    }'
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
import requests

response = requests.post(
    "https://api.apertis.ai/v1/decisions",
    headers={"Authorization": "Bearer <APERTIS_API_KEY>"},
    json={
        "model": "clef-2",
        "state": "Ticket: my card was charged twice for order 1182 and I want one charge back.",
        "questions": {
            "duplicate_charge": {
                "type": "noul",
                "instructions": "Was the customer charged twice?",
            },
            "team": {
                "type": "choice",
                "instructions": "Which team should take this ticket?",
                "criteria": {
                    "billing": "Charges, refunds and invoices.",
                    "technical": "Errors, latency and integration.",
                },
            },
        },
    },
)
response.raise_for_status()
print(response.json()["answers"]["team"]["choice"])
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-2-panel" data-tab="JavaScript">
<p class="code-tabs__label" data-pagefind-ignore>JavaScript</p>

```javascript
const response = await fetch('https://api.apertis.ai/v1/decisions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer <APERTIS_API_KEY>',
  },
  body: JSON.stringify({
    model: 'clef-2',
    state: 'Ticket: my card was charged twice for order 1182 and I want one charge back.',
    questions: {
      duplicate_charge: {
        type: 'noul',
        instructions: 'Was the customer charged twice?',
      },
      team: {
        type: 'choice',
        instructions: 'Which team should take this ticket?',
        criteria: {
          billing: 'Charges, refunds and invoices.',
          technical: 'Errors, latency and integration.',
        },
      },
    },
  }),
});
const { answers } = await response.json();
console.log(answers.team.choice);
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


## Request

| Field | Required | Description |
|---|---|---|
| `model` | yes | A decision model. See [Models](/models) for the current list. |
| `questions` | yes | An object with one entry per question. You choose each key, and the answer comes back under the same key. |
| `state` | yes | What the questions are about: a string, an object, or an array of strings and `image_url` parts. |
| `assets` | no | Images named by key, each `{"type": "image", "format": "png", "data_base64": "..."}`. Only `jev-1.16` takes it. |

### Question types

| `type` | Answer | `criteria` |
|---|---|---|
| `noul` | `noul`, the probability from 0 to 1 that the statement is true | optional |
| `choice` | `choice`, one of your labels, with `probabilities` | an object, label to description |
| `score` | `score`, a position on your scale, with `probabilities` | an array, lowest step first |

A type a model does not take is answered with HTTP 400.

### Images

`clef-2`, `gemini-decision-2` and `jev-1.16` read images. `nemotron-3.5-decision-8b` reads text only. Send an image as an `image_url` part of `state`, next to any text:

```json
{
  "model": "clef-2",
  "state": [
    "A photo the customer sent with the ticket.",
    { "type": "image_url", "image_url": { "url": "data:image/png;base64,..." } }
  ],
  "questions": {
    "damaged": {
      "type": "noul",
      "instructions": "Is the parcel in the photo damaged?"
    }
  }
}
```

A very small picture can be refused: `jev-1.16` answers 400 to one of 64x64 pixels and takes one of 512x512.

## Response

```json
{
  "id": "2026122315125597960065164860444",
  "model": "clef-2",
  "answers": {
    "duplicate_charge": { "type": "noul", "noul": 0.9944 },
    "team": {
      "type": "choice",
      "choice": "billing",
      "probabilities": { "billing": 0.9972, "technical": 0.0028 },
      "confidence": 0.9888
    }
  },
  "usage": { "input_tokens": 238, "output_tokens": 0 }
}
```

A probability is the model's own estimate. Set your thresholds on your own cases before you act on an answer without a person.

## Billing and access

- The charge is `usage.input_tokens` at the model's input price. Input tokens read from a cache are charged at the model's cache read price. Output is not charged.
- When you close the connection before the answer arrives, or the answer cannot be used, the request is charged for an estimate of its input tokens.
- The endpoint is pay as you go. A subscription key is refused with HTTP 403 and the code `decisions_requires_payg`.
- An API key with restricted permissions needs the `decisions` permission.
