---
title: "Prompt Cache"
description: "How prompt caching works on Apertis: which requests read a cached prompt, what cached tokens cost, and where usage reports them."
---

# Prompt Cache

## Overview

When requests start with the same long prefix, the model provider can keep that prefix in its prompt cache. Later requests read it from the cache instead of processing it again. Cached input tokens usually cost less than new ones.

The model still generates a new answer for every request. Apertis does not return a stored response for a repeated prompt.

## Using the Cache

- **Claude models:** mark the end of the prefix with `cache_control`. Without it, the whole prompt is billed at the input price. See [Messages](/api/text-generation/messages#prompt-cache-billing).
- **Other models with prompt caching:** send the same prefix again. No parameter is needed.

A request reads the cache only when its prefix is the same as an earlier one:

- Put the fixed parts first: tools, system message, documents, examples.
- Put the parts that change last: the user's question, dates, ids.
- Use the same model.

A cached prefix expires after a time the provider sets, and short prompts are not cached. A cache read is never guaranteed.

## Prices

Each [model's page](https://apertis.ai/models) lists its cache prices, and they are the same on every route that serves the model:

| Price | Applies to |
|---|---|
| Cache Read | Input tokens read from the cache |
| Cache Write (5m) | Input tokens written to the 5-minute cache |
| Cache Write (1h) | Input tokens written to the 1-hour cache |

These prices are for pay-as-you-go. A subscription request uses its plan's fixed rate, whether or not it reads the cache.

## Checking Cache Use

| Endpoint | Field |
|---|---|
| Chat Completions | `usage.prompt_tokens_details.cached_tokens` |
| Messages | `usage.cache_read_input_tokens` and `usage.cache_creation_input_tokens` |

[Request lookup](/api/utilities/request-lookup) returns the cache reads and writes of one request, with the amount charged.
