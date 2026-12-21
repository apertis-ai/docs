---
title: "Files"
description: "Upload a file once with POST /v1/files and reuse its id in Responses, Chat Completions and video requests: fields, limits, expiry, errors and storage pricing."
---

# Files

```json
/v1/files
```

Upload a file once, then refer to it by its id in later requests instead of sending the bytes each time. The endpoints follow the OpenAI Files API, and the OpenAI SDK works with `base_url` set to `https://api.apertis.ai/v1`. Where this page differs from OpenAI's, this page is right.

A file belongs to the owner of the API key that uploaded it: your personal account, or the organization and workspace the key belongs to. Keys with the same owner share the file. A key with any other owner cannot see it, and an id it sends is answered as if the file did not exist.


<aside class="admonition admonition-note">
<p class="admonition-title">Availability</p>

The Files API is enabled per account group. For a key whose group does not have it, every route on this page answers `501` with `api_not_implemented` (see [Errors](#errors)).

</aside>

## Upload a file

```json
POST /v1/files
```

Send a `multipart/form-data` request.


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-0" aria-controls="code-tabs-1-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-1" aria-controls="code-tabs-1-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-2" aria-controls="code-tabs-1-2-panel" aria-selected="false" tabindex="-1">JavaScript</button></div>
<div class="code-tabs__panel" id="code-tabs-1-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/files \
    -H "Authorization: Bearer <APERTIS_API_KEY>" \
    -F purpose="user_data" \
    -F file="@report.pdf"
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-1-panel" data-tab="Python">
<p class="code-tabs__label" data-pagefind-ignore>Python</p>

```python
from openai import OpenAI

client = OpenAI(base_url="https://api.apertis.ai/v1", api_key="<APERTIS_API_KEY>")

uploaded = client.files.create(file=open("report.pdf", "rb"), purpose="user_data")
print(uploaded.id)
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-2-panel" data-tab="JavaScript">
<p class="code-tabs__label" data-pagefind-ignore>JavaScript</p>

```javascript
import fs from 'node:fs';
import OpenAI from 'openai';

const client = new OpenAI({ baseURL: 'https://api.apertis.ai/v1', apiKey: '<APERTIS_API_KEY>' });

const uploaded = await client.files.create({
  file: fs.createReadStream('report.pdf'),
  purpose: 'user_data',
});
console.log(uploaded.id);
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


### Form fields

| Field | Required | Description |
|-------|----------|-------------|
| `file` | Yes | The file to store. Exactly one `file` part is accepted |
| `purpose` | Yes | `user_data` or `vision` |
| `expires_after[anchor]` | No | `created_at`. Send it together with `expires_after[seconds]` |
| `expires_after[seconds]` | No | Seconds from upload until the file expires: an integer from `3600` to `2592000` (1 hour to 30 days) |

Send `purpose` and the `expires_after` fields before the `file` part. If `expires_after` comes after the file part and asks for more than the default 7 days, the upload is refused with `400` and `error.param` `expires_after`.

Without `expires_after`, a file expires 7 days after upload.

### Response

```json
{
  "id": "file-AbC123dEf456GhI789jKl012",
  "object": "file",
  "bytes": 482113,
  "created_at": 1795910400,
  "expires_at": 1796515200,
  "filename": "report.pdf",
  "purpose": "user_data",
  "status": "processed",
  "status_details": null
}
```

| Field | Description |
|-------|-------------|
| `id` | `file-` followed by 24 letters and digits. Use it in later requests |
| `object` | Always `file` |
| `bytes` | Size of the stored file |
| `created_at`, `expires_at` | Unix timestamps, in seconds |
| `filename` | The name sent with the file part, clipped to 255 bytes |
| `purpose` | The value you sent |
| `status` | Always `processed` |
| `status_details` | Always `null` |

## List files

```json
GET /v1/files
```

Returns your unexpired files, newest first.

| Query parameter | Description |
|-----------------|-------------|
| `purpose` | Only files with this purpose |
| `limit` | An integer from `1` to `10000`. Default `10000` |
| `order` | `asc` or `desc`. Default `desc`, by creation time |
| `after` | A file id: return the files after it in the chosen order. An id that is not one of your files answers `404` |

```json
{
  "object": "list",
  "data": [ { "id": "file-AbC123dEf456GhI789jKl012", "object": "file", "...": "..." } ],
  "first_id": "file-AbC123dEf456GhI789jKl012",
  "last_id": "file-AbC123dEf456GhI789jKl012",
  "has_more": false
}
```

`first_id` and `last_id` are `null` when `data` is empty.

## Retrieve a file

```json
GET /v1/files/{file_id}
```

Returns the file object shown above.

## Retrieve the content

```json
GET /v1/files/{file_id}/content
```

Returns the bytes you uploaded. The `Content-Type` is the one sent with the file part, or `application/octet-stream` when there was none, and `Content-Disposition` is `attachment` with the file name.

## Delete a file

```json
DELETE /v1/files/{file_id}
```

```json
{ "id": "file-AbC123dEf456GhI789jKl012", "object": "file", "deleted": true }
```

A deleted file stops resolving at once and stops counting toward storage from the next hourly measurement (see [Pricing](#pricing)).

## Use a file id in a request

In a request to [Responses](/api/text-generation/responses) or [Chat Completions](/api/text-generation/chat-completions), put the id where you would otherwise send the file's content.

**Responses, `input_file`:**

```json
{
  "model": "<MODEL>",
  "input": [
    {
      "role": "user",
      "content": [
        { "type": "input_text", "text": "Summarize this document." },
        { "type": "input_file", "file_id": "file-AbC123dEf456GhI789jKl012" }
      ]
    }
  ]
}
```

**Chat Completions, a `file` content part:**

```json
{
  "model": "<MODEL>",
  "messages": [
    {
      "role": "user",
      "content": [
        { "type": "text", "text": "Summarize this document." },
        { "type": "file", "file": { "file_id": "file-AbC123dEf456GhI789jKl012" } }
      ]
    }
  ]
}
```

**Video understanding, `input_video_reference` (Responses):**

```json
{
  "model": "<MODEL>",
  "input": [
    {
      "role": "user",
      "content": [
        { "type": "input_text", "text": "What happens in this clip?" },
        { "type": "input_video_reference", "file_id": "file-AbC123dEf456GhI789jKl012" }
      ]
    }
  ]
}
```

A file id is also accepted in `input_image` and `input_audio` parts in the same way, where the model takes that kind of input.

Whether a request can use a file depends on the model that serves it:

- A request that names a file id is checked before any model is called. An id that is unknown, expired, deleted or belongs to another key owner is answered `404` with the body shown under [Errors](#errors).
- When no route for the requested model accepts that kind of file reference, the request is refused with `400` and the code `file_input_unsupported_on_route`. The message names the model, for example `no route for model <MODEL> accepts this input_video_reference file reference`.
- A file reference you send in a request is not billed as a separate storage charge. Storage is billed on the files you keep, as described under [Pricing](#pricing). The request itself is billed as usual, on the tokens the model reports.

## Limits

Limits apply to each key owner (your account, or the organization and workspace the key belongs to), counting unexpired files:

| Limit | Value |
|-------|-------|
| Stored bytes | 10 GiB |
| Stored files | 500 |
| Default expiry | 7 days after upload |
| Expiry you can set | 1 hour to 30 days |

An upload that would pass the stored-bytes or stored-files limit is refused with `400` and `storage_quota_exceeded`. Delete files, or wait for them to expire, and try again. 1 GiB is 2^30 bytes (1,073,741,824 bytes).

## Pricing

Keeping files is free up to a daily average of 1 GiB. Above that, storage costs **US$0.10 per GiB-day**. Uploading, listing, retrieving and deleting files cost nothing, and a file id used in a request adds no storage charge to it.

| | |
|---|---|
| Free allowance | The first 1 GiB (2^30 bytes) |
| Price above it | US$0.10 per GiB-day |

How a day is measured:

1. Once an hour, the service adds up the bytes of your unexpired files.
2. A day is the UTC day. Its stored amount is the average of its 24 hourly samples, so a file kept for 12 hours counts as half a day.
3. You pay for the part of that average above 1 GiB, at US$0.10 per GiB. For example, a day that averages 3 GiB costs (3 − 1) × US$0.10 = US$0.20.
4. After the UTC day ends, it is settled once. A day that costs something appears as **one row in your usage logs**, with the model name `file-storage`. A day at or below the free allowance has no row. When a day's charge could not be taken at settlement (see below), its row appears when the amount is collected.

The 1 GiB allowance is counted once for each user, however many keys the user has. When one user's files sit under both a personal key and an organization key, the amount above 1 GiB is split between them in proportion to their stored bytes, and each share is charged to its own payer.

### Who pays

The charge goes to the payer of the key that owns the file: your credits for a personal key, the organization's credits for an organization key. It follows the same spending checks as a model request for that payer, including any organization or workspace spend caps and member budgets.

If the payer cannot cover a day's charge, the amount stays owed and is collected from the payer's credits once they are topped up. While credits cannot cover what is owed plus a day of storage with the new file, uploads are refused with `403` (see [Errors](#errors)). Listing, retrieving, deleting and using existing files still work.

For other charges that are not per token, see [Non-token charges](/billing/payg#non-token-charges).

## Errors

Errors use the OpenAI error shape: `error.message`, `error.type`, `error.param` and `error.code`.

| Status | `error.code` | When |
|--------|--------------|------|
| `400` | `invalid_request` | The request is not `multipart/form-data` with a file part, `purpose` is missing or not `user_data` or `vision`, a second `file` part was sent, `expires_after` is invalid, or a list parameter is out of range. `error.param` names the field |
| `400` | `storage_quota_exceeded` | The upload would pass the stored-bytes or stored-files limit |
| `400` | `file_input_unsupported_on_route` | A request names a file id that no route for the requested model can use |
| `403` | `insufficient_user_quota` or `insufficient_org_quota` | Storage charging is on and the payer's credits cannot cover what is owed plus a day of storage with the new file. The code names a personal or an organization payer |
| `404` | none (`null`) | The id is unknown, expired, deleted or belongs to another key owner. All four cases return the same body |
| `413` | `file_too_large` | The file is larger than the per-file limit |
| `500` | `file_internal_error` | The file could not be saved, looked up, listed or deleted. Retry shortly |
| `501` | `api_not_implemented` | The Files API is not available for the key's group |
| `503` | `file_store_unavailable` | File storage could not be reached. Retry shortly |

Bodies for the cases you are most likely to handle:

```json
{
  "error": {
    "message": "The storage quota for this key's owner is used up. Delete files or wait for them to expire.",
    "type": "invalid_request_error",
    "param": null,
    "code": "storage_quota_exceeded"
  }
}
```

```json
{
  "error": {
    "message": "The file is larger than the 100000000 byte limit.",
    "type": "invalid_request_error",
    "param": null,
    "code": "file_too_large"
  }
}
```

```json
{
  "error": {
    "message": "No such File object.",
    "type": "invalid_request_error",
    "param": null,
    "code": null
  }
}
```

```json
{
  "error": {
    "message": "API not implemented",
    "type": "api_error",
    "param": "",
    "code": "api_not_implemented"
  }
}
```

```json
{
  "error": {
    "message": "The balance that pays for file storage is used up. Add credits and try again.",
    "type": "api_error",
    "param": null,
    "code": "insufficient_user_quota"
  }
}
```

See [Error Codes](/help/error-codes) for the errors every endpoint can return, and [Rate Limits](/billing/rate-limits) for request limits.
