# @apertis/ai-sdk-provider

Official [Vercel AI SDK](https://sdk.vercel.ai/) Provider for Apertis, enabling access to the models available to your Apertis API key through a standardized AI SDK interface.

## Installation

```bash
npm install @apertis/ai-sdk-provider ai
```

Or using other package managers:

```bash
# pnpm
pnpm add @apertis/ai-sdk-provider ai

# yarn
yarn add @apertis/ai-sdk-provider ai
```

Use version 3.0.1 or later. Versions 2.0.0 to 3.0.0 fail with `ERR_MODULE_NOT_FOUND` when imported from an ES module.

## Setup

1. [Create an Apertis account](https://apertis.ai/register).
2. Create an API key from [**Apertis Keys**](https://apertis.ai/setting?tab=keys).

### Environment Variable

```bash
export APERTIS_API_KEY=sk-your-api-key
```

### Code Configuration

```typescript
import { createApertis } from '@apertis/ai-sdk-provider';

const apertis = createApertis({
  apiKey: process.env.APERTIS_API_KEY,
});
```

## Usage Examples

### Basic Text Generation

```typescript
import { apertis } from '@apertis/ai-sdk-provider';
import { generateText } from 'ai';

const { text } = await generateText({
  model: apertis('{{model:gpt}}'),
  prompt: 'Explain quantum computing in simple terms.',
});

console.log(text);
```

### Streaming

```typescript
import { apertis } from '@apertis/ai-sdk-provider';
import { streamText } from 'ai';

const { textStream } = await streamText({
  model: apertis('{{model:claude-sonnet}}'),
  prompt: 'Write a poem about programming.',
});

for await (const chunk of textStream) {
  process.stdout.write(chunk);
}
```

### Tool Calling (Function Calling)

```typescript
import { apertis } from '@apertis/ai-sdk-provider';
import { generateText, tool } from 'ai';
import { z } from 'zod';

const { text } = await generateText({
  model: apertis('{{model:gpt}}'),
  tools: {
    weather: tool({
      description: 'Get weather information for a location',
      parameters: z.object({ location: z.string() }),
      execute: async ({ location }) => `Sunny, 22°C in ${location}`,
    }),
  },
  prompt: 'What is the weather in Tokyo?',
});
```

### Embeddings

```typescript
import { apertis } from '@apertis/ai-sdk-provider';
import { embed, embedMany } from 'ai';

// Single embedding
const { embedding } = await embed({
  model: apertis.textEmbeddingModel('jina-embeddings-v3'),
  value: 'Hello world',
});

// Batch embeddings
const { embeddings } = await embedMany({
  model: apertis.textEmbeddingModel('jina-embeddings-v3', {
    dimensions: 256, // Optional: reduce dimensions
  }),
  values: ['Hello', 'World'],
});
```

## Supported Models

Access models from multiple providers through Apertis. Model availability changes over time and can vary by key type, so use [`GET /v1/models`](/api/utilities/models) as the source of truth.

### Chat Models
- **OpenAI**: `{{model:gpt}}`, `{{model:gpt-mini}}`
- **Anthropic**: `{{model:claude-sonnet}}`, `{{model:claude-haiku}}`
- **Google**: `{{model:gemini-pro}}`

The examples above are illustrative. Query the model catalog before pinning an ID in production.

### Embedding Models
- `jina-embeddings-v3`
- `mistral-embed-2312`
- `gemini-embedding-2-preview`

## Context Compression

Enable [context compression](/api/text-generation/context-compression) via custom headers to reduce token usage for long conversations:

```typescript
import { createApertis } from '@apertis/ai-sdk-provider';
import { generateText } from 'ai';

const apertis = createApertis({
  apiKey: process.env.APERTIS_API_KEY,
  headers: {
    'X-Context-Compression': 'on',
    'X-Compression-Model': '{{model:gpt-mini}}',
  },
});

const { text } = await generateText({
  model: apertis('{{model:gpt}}'),
  messages: [
    { role: 'user', content: 'Explain distributed systems' },
    { role: 'assistant', content: 'Distributed systems are...' },
    // ... long conversation history ...
    { role: 'user', content: 'Summarize the key points' },
  ],
});
```

## Advanced Configuration

```typescript
import { createApertis } from '@apertis/ai-sdk-provider';

const apertis = createApertis({
  apiKey: 'sk-your-api-key',           // API Key
  baseURL: 'https://api.apertis.ai/v1', // API endpoint
  headers: { 'X-Custom': 'value' },     // Custom headers
});
```

## Resources

- [GitHub Repository](https://github.com/apertis-ai/apertis-sdk)
- [npm Package](https://www.npmjs.com/package/@apertis/ai-sdk-provider)
- [Vercel AI SDK Documentation](https://sdk.vercel.ai/)
