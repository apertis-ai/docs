---
title: "Audio API"
---

# Audio API

The Audio API enables speech-to-text transcription, text-to-speech synthesis, and audio-input chat completions. This reference covers all audio-related endpoints.

## Overview

| Endpoint | Description |
|----------|-------------|
| `/v1/audio/transcriptions` | Convert audio to text |
| `/v1/audio/translations` | Not currently available, see [Audio Translation](#audio-translation) |
| `/v1/audio/speech` | Convert text to audio |
| `/v1/chat/completions` | Reason over audio input (`perceptron-mk1.5`) |

<aside class="admonition admonition-info">
<p class="admonition-title">PAYG token required</p>

Audio endpoints — and any chat completion request that uses an audio modality — require a **Pay-As-You-Go (PAYG) token**. Subscription tokens (`sk-sub_...`) currently receive HTTP 403 with error code `audio_requires_payg`. Plan allowance support for audio is on the roadmap; until then, generate a PAYG key from the dashboard to use audio features.

</aside>

## Speech to Text (Transcription)

Convert audio files to text in the original language.

### Endpoint

```
POST /v1/audio/transcriptions
```

### Request

**Headers:**
```
Authorization: Bearer sk-your-api-key
Content-Type: multipart/form-data
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | file | Yes | Audio file (max 25 MB) |
| `model` | string | Yes | Transcription model — see [Supported Transcription Models](#supported-transcription-models) |
| `language` | string | No | Language code (ISO 639-1) |
| `prompt` | string | No | Context or spelling hints |
| `response_format` | string | No | `json` (default) or `verbose_json`, which adds timed segments and works with the models marked in the table below. `text`, `srt` and `vtt` return HTTP 400 `unsupported_audio_parameter` |
| `temperature` | number | No | Sampling temperature (0-1, default 0) |

#### Supported Transcription Models

| Model | Best for | Notes |
|-------|----------|-------|
| `whisper-1` | General-purpose, multilingual | OpenAI's reliable baseline |
| `gpt-4o-mini-transcribe` | Cheap GPT-4o-grade transcription | Returns `json` only |
| `gpt-4o-transcribe` | Highest accuracy, especially Chinese / noisy audio | Returns `json` only — **recommended default for CJK content** |
| `gpt-transcribe` | OpenAI transcription billed by audio length | Returns `json` only |
| `nova-3` | Transcription with timed segments | Supports `verbose_json` |
| `gemini-3.5-transcribe` | Transcription with timed segments | Supports `verbose_json` |
| `inworld-stt-1.5` | Transcription with timed words | Supports `verbose_json`, with segments and words |
| `voxtral-small-transcribe-3-1` | Transcription with timed segments | Supports `verbose_json` |
| `voxtral-mini-transcribe-3-1` | The smaller Voxtral model, lower price | Supports `verbose_json` |

The [Models page](https://apertis.ai/models) lists every transcription model on sale with its price.

### Supported Audio Formats

- `flac`
- `mp3`
- `mp4`
- `mpeg`
- `mpga`
- `m4a`
- `ogg`
- `wav`
- `webm`

### Example: Basic Transcription

**cURL:**
```bash
curl https://api.apertis.ai/v1/audio/transcriptions \
  -H "Authorization: Bearer sk-your-api-key" \
  -F file="@audio.mp3" \
  -F model="whisper-1"
```

**Python:**
```python
from openai import OpenAI

client = OpenAI(
    api_key="sk-your-api-key",
    base_url="https://api.apertis.ai/v1"
)

audio_file = open("audio.mp3", "rb")
transcript = client.audio.transcriptions.create(
    model="whisper-1",
    file=audio_file
)

print(transcript.text)
```

**Node.js:**
```javascript
import OpenAI from 'openai';
import fs from 'fs';

const client = new OpenAI({
  apiKey: 'sk-your-api-key',
  baseURL: 'https://api.apertis.ai/v1'
});

const transcript = await client.audio.transcriptions.create({
  model: 'whisper-1',
  file: fs.createReadStream('audio.mp3')
});

console.log(transcript.text);
```

### Response

**JSON format (default):**
```json
{
  "text": "Hello, this is a transcription of the audio file."
}
```

**Verbose JSON format:**
```json
{
  "task": "transcribe",
  "language": "english",
  "duration": 5.5,
  "text": "Hello, this is a transcription of the audio file.",
  "segments": [
    {
      "id": 0,
      "start": 0.0,
      "end": 2.5,
      "text": "Hello, this is",
      "tokens": [50364, 2425, 11, 341, 307],
      "temperature": 0.0,
      "avg_logprob": -0.25,
      "compression_ratio": 1.2,
      "no_speech_prob": 0.01
    }
  ]
}
```

### Example: With Language Hint

Improve accuracy by specifying the language:

```python
transcript = client.audio.transcriptions.create(
    model="whisper-1",
    file=audio_file,
    language="zh"  # Chinese
)
```

### Example: With Spelling Hints

Provide context for uncommon words:

```python
transcript = client.audio.transcriptions.create(
    model="whisper-1",
    file=audio_file,
    prompt="Apertis, API, OpenAI, GPT-6 Sol"  # Spelling hints
)
```

### Example: SRT Subtitles

Ask for `verbose_json` and write the timed segments as a subtitle file:

```python
def srt_time(seconds):
    ms = round(seconds * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"

transcript = client.audio.transcriptions.create(
    model="whisper-1",
    file=audio_file,
    response_format="verbose_json"
)

with open("subtitles.srt", "w") as f:
    for number, segment in enumerate(transcript.segments, start=1):
        f.write(f"{number}\n{srt_time(segment.start)} --> {srt_time(segment.end)}\n{segment.text.strip()}\n\n")
```

## Audio Translation

<aside class="admonition admonition-caution">
<p class="admonition-title">Not currently available</p>

`POST /v1/audio/translations` is not available on `api.apertis.ai`; requests return HTTP 501 `audio_translations_not_supported` (checked 2026-12-23).

</aside>

To get English text from audio in another language, transcribe it and send the text to a chat model:

```python
transcript = client.audio.transcriptions.create(
    model="gpt-4o-transcribe",
    file=open("french_audio.mp3", "rb")
)

translation = client.chat.completions.create(
    model="gpt-5.4-mini",
    messages=[{"role": "user", "content": f"Translate into English:\n\n{transcript.text}"}]
)

print(translation.choices[0].message.content)
```

## Text to Speech (TTS)

Convert text to natural-sounding audio.

### Endpoint

```
POST /v1/audio/speech
```

### Request

**Headers:**
```
Authorization: Bearer sk-your-api-key
Content-Type: application/json
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `model` | string | Yes | TTS model — see [Supported TTS Models](#supported-tts-models) |
| `input` | string | Yes | Text to convert (max 4096 chars) |
| `voice` | string | Yes | Voice to use |
| `response_format` | string | No | `mp3` or `pcm` (default: 24 kHz, 16-bit, mono, no file header). Set `mp3` to get a playable file |
| `speed` | number | No | Speed (0.5-2.0, default 1.0) |

`instructions` is not supported and returns HTTP 400 `unsupported_audio_parameter`.

#### Supported TTS Models

| Model | Best for | Voices |
|-------|----------|--------|
| `speech-2.8-hd` | Narration, highest quality | `alloy`, `echo`, `fable`, `onyx`, `nova`, `shimmer` |
| `speech-2.8-turbo` | Lower price and latency | `alloy`, `echo`, `fable`, `onyx`, `nova`, `shimmer` |
| `s2.1-pro` | Multilingual speech | `alloy` |
| `qwen-audio-3.0-tts-plus` | Chinese and English speech | `longanlingxin` |
| `qwen-audio-3.0-tts-flash` | Chinese and English speech, lower price | `loongjohn` |
| `aura-2` | English speech for voice agents | `aura-2-thalia-en` |
| `inworld-tts-2` | Dialogue and narration | A preset name, for example `Ashley` |
| `inworld-tts-2-flash` | Dialogue and narration, lower price | A preset name, for example `Ashley` |
| `voxtral-mini-tts-3-1` | Speech in more than 35 languages | A preset name, for example `en_paul_neutral` |
| `chatterbox-multilingual` | Speech in 23 languages, open weights | `default` |
| `chatterbox-turbo` | English speech for voice agents, open weights | `default` |

A voice belongs to its model: a request with a voice that the model does not have fails. The [Models page](https://apertis.ai/models) lists every speech model on sale, and each model's page has a working sample.

### Example: Basic TTS

**Python:**
```python
response = client.audio.speech.create(
    model="speech-2.8-hd",
    voice="alloy",
    input="Hello! Welcome to Apertis API documentation.",
    response_format="mp3"
)

# Save to file
response.write_to_file("output.mp3")
```

**Node.js:**
```javascript
const response = await client.audio.speech.create({
  model: 'speech-2.8-hd',
  voice: 'alloy',
  input: 'Hello! Welcome to Apertis API documentation.',
  response_format: 'mp3'
});

const buffer = Buffer.from(await response.arrayBuffer());
fs.writeFileSync('output.mp3', buffer);
```

**cURL:**
```bash
curl https://api.apertis.ai/v1/audio/speech \
  -H "Authorization: Bearer sk-your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "speech-2.8-hd",
    "voice": "alloy",
    "input": "Hello! Welcome to Apertis API documentation.",
    "response_format": "mp3"
  }' \
  --output output.mp3
```

### Response

Binary audio data in the requested format. Without `response_format` the body is raw `pcm`, which most players cannot open.

### Example: Raw PCM

For low-latency playback, or to write your own container:

```python
import wave

response = client.audio.speech.create(
    model="speech-2.8-hd",
    voice="nova",
    input="This is uncompressed audio.",
    response_format="pcm"
)

with wave.open("output.wav", "wb") as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(24000)
    f.writeframes(response.content)
```

### Example: Adjusting Speed

```python
# Slower speech
response = client.audio.speech.create(
    model="speech-2.8-hd",
    voice="onyx",
    input="Speaking slowly and clearly.",
    response_format="mp3",
    speed=0.75
)

# Faster speech
response = client.audio.speech.create(
    model="speech-2.8-hd",
    voice="echo",
    input="Speaking quickly!",
    response_format="mp3",
    speed=1.5
)
```

### Streaming TTS

For real-time audio streaming:

```python
with client.audio.speech.with_streaming_response.create(
    model="speech-2.8-hd",
    voice="alloy",
    input="Streaming audio in real-time...",
    response_format="pcm"
) as response:
    for chunk in response.iter_bytes():
        # Process audio chunks as they arrive
        audio_player.play(chunk)
```

## Audio in Chat Completions

`perceptron-mk1.5` accepts audio input through the standard `/v1/chat/completions` endpoint and answers in text. The model reasons over the audio directly rather than passing through a transcription step.

### Endpoint

```
POST /v1/chat/completions
```

### Request

Use the standard chat completions schema, with two requirements:

- A user message whose `content` array includes an `input_audio` block with `{data: <base64>, format: "wav"}`
- `max_tokens`, a positive number. Without it the request returns HTTP 400 `audio_output_unbounded`

### Example

**Python (openai SDK):**
```python
import base64
from openai import OpenAI

client = OpenAI(api_key="sk-your-payg-api-key", base_url="https://api.apertis.ai/v1")

with open("question.wav", "rb") as f:
    audio_b64 = base64.b64encode(f.read()).decode()

response = client.chat.completions.create(
    model="perceptron-mk1.5",
    max_tokens=1000,
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "What does this recording say, and how should I reply?"},
                {"type": "input_audio", "input_audio": {"data": audio_b64, "format": "wav"}},
            ],
        }
    ],
)

print(response.choices[0].message.content)
```

**cURL:**
```bash
AUDIO_B64=$(base64 -i question.wav)
curl https://api.apertis.ai/v1/chat/completions \
  -H "Authorization: Bearer sk-your-payg-api-key" \
  -H "Content-Type: application/json" \
  -d "{
    \"model\": \"perceptron-mk1.5\",
    \"max_tokens\": 1000,
    \"messages\": [{
      \"role\": \"user\",
      \"content\": [
        {\"type\": \"text\", \"text\": \"Summarise this clip.\"},
        {\"type\": \"input_audio\", \"input_audio\": {\"data\": \"${AUDIO_B64}\", \"format\": \"wav\"}}
      ]
    }]
  }"
```

### Notes

- Subscription tokens are blocked at the gateway with HTTP 403 / `audio_requires_payg`. Use a PAYG token.
- Streaming (`stream: true`) works with audio input.
- Audio output from chat (`modalities: ["text", "audio"]`) is not available. To speak the answer, send its text to [`/v1/audio/speech`](#text-to-speech-tts).
- Other chat models return HTTP 400 for an `input_audio` block. Transcribe the audio first and send them the text.

## Supported Languages

### Transcription Languages

Whisper supports transcription in 50+ languages:

| Language | Code | Language | Code |
|----------|------|----------|------|
| English | en | Chinese | zh |
| Spanish | es | Japanese | ja |
| French | fr | Korean | ko |
| German | de | Arabic | ar |
| Italian | it | Hindi | hi |
| Portuguese | pt | Russian | ru |

[Full list of supported languages](https://platform.openai.com/docs/guides/speech-to-text/supported-languages)

### TTS Languages

Text-to-speech primarily supports:
- English (best quality)
- Most major languages (good quality)

<aside class="admonition admonition-note">
<p class="admonition-title">Note</p>

While TTS can handle multiple languages, voice quality is optimized for English.

</aside>

## Best Practices

### Audio Quality

For best transcription results:

1. **Use high-quality audio** - 16kHz or higher sample rate
2. **Minimize background noise** - Clear recordings work best
3. **Use appropriate format** - MP3 or WAV recommended
4. **Keep files under 25MB** - Split longer recordings

### Optimizing TTS

1. **Use punctuation** - Helps with natural pauses
2. **Break long text** - Split into sentences for better pacing
3. **Choose appropriate voice** - Match voice to content type
4. **Adjust speed** - Slower for clarity, faster for efficiency

### Long Audio Handling

For files larger than 25MB:

```python
from pydub import AudioSegment

# Split audio into 10-minute chunks
audio = AudioSegment.from_file("long_audio.mp3")
chunk_length = 10 * 60 * 1000  # 10 minutes in milliseconds

chunks = [audio[i:i+chunk_length] for i in range(0, len(audio), chunk_length)]

transcripts = []
for i, chunk in enumerate(chunks):
    chunk.export(f"chunk_{i}.mp3", format="mp3")
    with open(f"chunk_{i}.mp3", "rb") as f:
        result = client.audio.transcriptions.create(
            model="whisper-1",
            file=f
        )
        transcripts.append(result.text)

full_transcript = " ".join(transcripts)
```

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `Invalid file format` | Unsupported audio format | Convert to MP3/WAV |
| `File too large` | Exceeds 25MB limit | Split into chunks |
| `Invalid model` | Model not available | Check model name |
| `Rate limit exceeded` | Too many requests | Implement backoff |

### Error Response Example

```json
{
  "error": {
    "message": "Invalid file format. Supported formats: mp3, mp4, mpeg, mpga, m4a, wav, webm",
    "type": "invalid_request_error",
    "code": "invalid_file_format"
  }
}
```

## Pricing

For current model pricing, please visit the [Models page](https://apertis.ai/models).

## Related Topics

- [Chat Completions](/api/text-generation/chat-completions) - Text generation API
- [Embeddings](/api/embeddings/embeddings-api) - Text embeddings API
- [Rate Limits](/billing/rate-limits) - Request limits
- [Error Codes](/help/error-codes) - Error reference
