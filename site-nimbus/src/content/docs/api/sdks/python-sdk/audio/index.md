---
title: "Audio"
---

# Audio

Transcribe audio, generate speech from text, and send audio to a chat model.

## Prerequisites

```bash
pip install "apertis>=0.4.0"
```

`client.audio` needs `apertis` 0.4.0 or later.

Get your API Key from [**Apertis**](https://apertis.ai/setting?tab=keys)

## Speech to Text (Transcription)

```python
from apertis import Apertis

def main():
    client = Apertis()

    with open("audio.mp3", "rb") as audio_file:
        response = client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file
        )

    print(response.text)

if __name__ == "__main__":
    main()
```

## Transcription with Options

```python
from apertis import Apertis

def main():
    client = Apertis()

    with open("audio.mp3", "rb") as audio_file:
        response = client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_file,
            language="en",           # Specify language for better accuracy
            prompt="Technical discussion about AI and machine learning",  # Context hint
            response_format="verbose_json",  # Get detailed output
            temperature=0.0          # Lower = more deterministic
        )

    print(f"Text: {response.text}")

    # verbose_json fields such as segments are kept as plain dicts
    for segment in response.model_dump().get("segments", []):
        print(f"  [{segment['start']:.2f}s - {segment['end']:.2f}s] {segment['text']}")

if __name__ == "__main__":
    main()
```

## Translation (Audio to English)

`client.audio.translations.create()` exists, but the endpoint is [not currently available](/api/audio-video/audio#audio-translation). Transcribe the audio, then ask a chat model for the English text:

```python
from apertis import Apertis

def main():
    client = Apertis()

    with open("spanish_audio.mp3", "rb") as audio_file:
        transcript = client.audio.transcriptions.create(
            model="gpt-4o-transcribe",
            file=audio_file
        )

    response = client.chat.completions.create(
        model="gpt-5.4-mini",
        messages=[{"role": "user", "content": f"Translate into English:\n\n{transcript.text}"}]
    )

    print(f"English translation: {response.choices[0].message.content}")

if __name__ == "__main__":
    main()
```

## Text to Speech

```python
from apertis import Apertis

def main():
    client = Apertis()

    response = client.audio.speech.create(
        model="speech-2.8-hd",
        voice="alloy",
        input="Hello! Welcome to Apertis AI. How can I help you today?",
        response_format="mp3"
    )

    response.write_to_file("output.mp3")

    print("Audio saved to output.mp3")

if __name__ == "__main__":
    main()
```

## Voice, Format and Speed

```python
from apertis import Apertis

def main():
    client = Apertis()

    response = client.audio.speech.create(
        model="speech-2.8-hd",
        voice="nova",            # Different voice
        input="This is text-to-speech audio with a different voice.",
        response_format="mp3",   # "mp3" or "pcm"; without it the audio is raw PCM
        speed=1.25               # 0.5 to 2.0, normal is 1.0
    )

    response.write_to_file("output_nova.mp3")

    print("Audio saved to output_nova.mp3")

if __name__ == "__main__":
    main()
```

## Streaming Text to Speech

`client.audio.speech.create()` returns the whole audio file at once. To write the audio while it is still being generated, use the OpenAI SDK's streaming response pointed at Apertis:

```python
import os
from openai import OpenAI

def main():
    client = OpenAI(api_key=os.environ["APERTIS_API_KEY"], base_url="https://api.apertis.ai/v1")

    with client.audio.speech.with_streaming_response.create(
        model="speech-2.8-hd",
        voice="shimmer",
        input="This audio is being streamed as it's generated.",
        response_format="mp3",
    ) as response:
        response.stream_to_file("streamed_output.mp3")

    print("Streamed audio saved to streamed_output.mp3")

if __name__ == "__main__":
    main()
```

## Audio in Chat (Multimodal)

```python
import base64
from apertis import Apertis

def main():
    client = Apertis()

    # Read and encode audio file
    with open("question.wav", "rb") as f:
        audio_data = base64.standard_b64encode(f.read()).decode("utf-8")

    response = client.chat.completions.create(
        model="perceptron-mk1.5",
        max_tokens=1000,  # required with audio input
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "Please respond to this audio message:"},
                    {
                        "type": "input_audio",
                        "input_audio": {
                            "data": audio_data,
                            "format": "wav"
                        }
                    }
                ]
            }
        ]
    )

    print(response.choices[0].message.content)

if __name__ == "__main__":
    main()
```

## Batch Transcription

```python
import asyncio
from pathlib import Path
from apertis import AsyncApertis

async def transcribe_file(client: AsyncApertis, file_path: str) -> dict:
    """Transcribe a single audio file."""
    with open(file_path, "rb") as f:
        response = await client.audio.transcriptions.create(
            model="whisper-1",
            file=f
        )
    return {"file": file_path, "text": response.text}

async def main():
    client = AsyncApertis()

    # List of audio files to process
    audio_files = list(Path("audio_folder").glob("*.mp3"))

    # Process files concurrently
    tasks = [transcribe_file(client, str(f)) for f in audio_files]
    results = await asyncio.gather(*tasks)

    for result in results:
        print(f"\n{result['file']}:")
        print(f"  {result['text'][:100]}...")

if __name__ == "__main__":
    asyncio.run(main())
```

## Supported Models

### Transcription

| Model | Description |
|-------|-------------|
| `whisper-1` | OpenAI Whisper for speech recognition, with timed segments |
| `gpt-4o-transcribe` | Highest accuracy, especially Chinese and noisy audio |
| `gpt-4o-mini-transcribe` | Lower-cost transcription |

### Text to Speech

| Model | Description |
|-------|-------------|
| `speech-2.8-hd` | Highest quality; voices `alloy`, `echo`, `fable`, `onyx`, `nova`, `shimmer` |
| `speech-2.8-turbo` | Lower price and latency; the same voices |
| `qwen-audio-3.0-tts-plus` | Chinese and English; voice `longanlingxin` |

The [Audio API](/api/audio-video/audio#supported-tts-models) page lists the voices of the other speech models.

## API Reference

### Transcription Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `file` | `file` | Audio file (required) |
| `model` | `str` | Model identifier (required) |
| `language` | `str` | ISO language code |
| `prompt` | `str` | Context hint for transcription |
| `response_format` | `str` | `"json"` (default) or `"verbose_json"` with `whisper-1` |
| `temperature` | `float` | Sampling temperature |
| `timestamp_granularities` | `list` | `["word"]` and/or `["segment"]`, with `verbose_json` |

`file` accepts a path, an open binary file, `bytes`, or a `(filename, bytes)` tuple. The file name's extension tells the API the audio format.

### Speech Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `model` | `str` | TTS model (required) |
| `voice` | `str` | Voice selection (required) |
| `input` | `str` | Text to convert (required) |
| `response_format` | `str` | `"mp3"` or `"pcm"` (default: raw 24 kHz PCM) |
| `speed` | `float` | Speed multiplier (0.5 to 2.0) |

`speech.create()` returns an object with `.content` (the audio bytes) and `.write_to_file(path)`.

### Supported Audio Formats

- MP3
- MP4
- MPEG
- MPGA
- M4A
- WAV
- WebM
