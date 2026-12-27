---
title: "Video API"
description: "Create a video from a prompt and an optional reference image with POST /v1/videos, follow the job, and download the file. Works with the OpenAI SDKs."
---

# Video API

A video takes longer to make than one request should wait: a 4-second clip took about 40 seconds in our tests, and a longer one takes more. So it is a job with three calls: start it, read it until it ends, download the file. The three calls have the shape the OpenAI SDKs use, so `videos.create`, `videos.retrieve` and `videos.download_content` work with the Apertis base URL. Listing, deleting, editing and extending videos are not available.

| Call | What it does |
|---|---|
| `POST /v1/videos` | Starts a job and returns its `id`. The call can take up to about two minutes. |
| `GET /v1/videos/{id}` | Reads the job |
| `GET /v1/videos/{id}/content` | Downloads the finished file |

## Example


<div class="code-tabs">
<div class="code-tabs__list" role="tablist" aria-label="Code samples" data-pagefind-ignore hidden><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-0" aria-controls="code-tabs-1-0-panel" aria-selected="true" tabindex="0">cURL</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-1" aria-controls="code-tabs-1-1-panel" aria-selected="false" tabindex="-1">Python</button><button type="button" role="tab" class="code-tabs__tab" id="code-tabs-1-2" aria-controls="code-tabs-1-2-panel" aria-selected="false" tabindex="-1">JavaScript</button></div>
<div class="code-tabs__panel" id="code-tabs-1-0-panel" data-tab="cURL">
<p class="code-tabs__label" data-pagefind-ignore>cURL</p>

```bash
curl https://api.apertis.ai/v1/videos \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer <APERTIS_API_KEY>" \
    -d '{
        "model": "muse-video-2",
        "prompt": "A red paper kite flies over the sea at sunset.",
        "seconds": "4",
        "size": "1280x720"
    }'

curl https://api.apertis.ai/v1/videos/<VIDEO_ID> \
    -H "Authorization: Bearer <APERTIS_API_KEY>"

curl https://api.apertis.ai/v1/videos/<VIDEO_ID>/content \
    -H "Authorization: Bearer <APERTIS_API_KEY>" \
    -o kite.mp4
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

video = client.videos.create_and_poll(
    model="muse-video-2",
    prompt="A red paper kite flies over the sea at sunset.",
    seconds="4",
    size="1280x720",
)

if video.status == "completed":
    client.videos.download_content(video.id).write_to_file("kite.mp4")
else:
    print(video.error)
```

</div>
<div class="code-tabs__panel" id="code-tabs-1-2-panel" data-tab="JavaScript">
<p class="code-tabs__label" data-pagefind-ignore>JavaScript</p>

```javascript
import { writeFile } from 'node:fs/promises';
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: '<APERTIS_API_KEY>',
  baseURL: 'https://api.apertis.ai/v1'
});

let video = await client.videos.create({
  model: 'muse-video-2',
  prompt: 'A red paper kite flies over the sea at sunset.',
  seconds: '4',
  size: '1280x720'
});

while (video.status === 'queued' || video.status === 'in_progress') {
  await new Promise((resolve) => setTimeout(resolve, 10_000));
  video = await client.videos.retrieve(video.id);
}

if (video.status === 'completed') {
  const file = await client.videos.downloadContent(video.id);
  await writeFile('kite.mp4', Buffer.from(await file.arrayBuffer()));
} else {
  console.error(video.error);
}
```

</div>
<script>__apertisCodeTabs(document.currentScript.parentNode)</script>
</div>


## Start a job

Send JSON or a multipart form.

| Field | Required | Description |
|---|---|---|
| `model` | yes | `seedance-2.6`, `seedance-2.6-flash` or `muse-video-2`. See [Models and sizes](#models-and-sizes) |
| `prompt` | yes | What the video shows |
| `seconds` | no | A whole number from 4 to 30. Default `4` |
| `size` | no | Width x height, one of the sizes of the model. Default `720x1280` |
| `input_reference` | no | One JPEG, PNG or WebP image, up to 20 MB. `muse-video-2` follows it as a reference; both Seedance models use it as the first frame. In JSON it is `{"image_url": "..."}` with an `https://` URL or a base64 data URL. In a form it is the file. |

Any other field is answered with HTTP 400 and its name, so a setting is never ignored without telling you.

### Models and sizes

Every model makes the video with synchronized audio.

| Model | Sizes |
|---|---|
| `seedance-2.6` | 720p, 1080p and 4K |
| `seedance-2.6-flash` | 720p and 1080p |
| `muse-video-2` | `1280x720`, `720x1280`, `720x720`, `960x720`, `720x960`, `1680x720` |

The Seedance sizes:

| Shape | 720p | 1080p | 4K (`seedance-2.6` only) |
|---|---|---|---|
| 16:9 | `1280x720` | `1920x1080` | `3840x2160` |
| 9:16 | `720x1280` | `1080x1920` | `2160x3840` |
| 1:1 | `960x960` | `1080x1080` | `2160x2160` |
| 4:3 | `1112x834` | `1440x1080` | `2880x2160` |
| 3:4 | `834x1112` | `1080x1440` | `2160x2880` |
| 21:9 | `1470x630` | `2520x1080` | `5040x2160` |

## Read a job

`status` is `queued`, `in_progress`, `completed` or `failed`, and `progress` runs from 0 to 100. While the job runs, the `openai-poll-after-ms` header says how long to wait before the next read. Reading more often returns the same answer.

A failed job carries an `error` with a `code` and a `message`:

| `code` | Meaning |
|---|---|
| `video_content_rejected` | Content moderation refused the video. Change the prompt or the image. |
| `video_generation_failed` | The video could not be made. |
| `video_generation_cancelled` | The job was cancelled before it was finished. |
| `video_generation_expired` | The job was not finished in time. |

A job can be read only by the account, organization and workspace that started it, for 30 days. After that, and for a key of anyone else, the answer is HTTP 404 `video_not_found`. The `X-Apertis-Workspace` header does not change which jobs a key can read: it only selects the workspace a request is billed to.

## Completion notification

You do not have to poll until the job ends. Subscribe a [webhook endpoint](/billing/balance-alerts-and-webhooks) to `video.completed` and `video.failed`. The event is sent to the endpoints of the member who started the job, and its `data` is the job as this API returns it.

## Download the file

Download the file soon after the job completes. `expires_at` on the job, when present, says until when it is kept.

| Status | `code` | Meaning |
|---|---|---|
| 409 | `video_not_ready` | The file cannot be downloaded yet. On a job that completed a while ago, it is no longer kept. |
| 404 | `video_not_available` | The job failed, so there is no file |
| 410 | `video_expired` | The file is no longer kept |

## Billing and access

- The price is per second of video, and the [model catalog](/models) shows it. For the Seedance models it depends on the size, and each model's page lists the price of every size. The whole price is held when the job starts and charged when the job completes.
- A job that fails is charged only for the work done before it failed, and nothing when that is zero. The rest of the held price is returned.
- A job with no final status 24 hours after it started is charged the held price. So is a failed job whose cost cannot be confirmed for 24 hours.
- A create call answered with HTTP 503 `video_submit_unconfirmed` or `video_record_failed` is charged, because a video may have been made. It carries `x-should-retry: false`: do not retry it automatically.
- The endpoint is pay as you go. A subscription key is refused with HTTP 403 and the code `videos_requires_payg`.
- An API key with restricted permissions needs the `videos` permission. If the held price used up the key's own limit, read the job with another key of the same account, organization and workspace, or raise the limit.

## Video understanding

To have a model analyse a video rather than generate one, send the video to a video-capable chat model through Chat Completions. See [Video understanding with the Python SDK](/api/sdks/python-sdk/video).
