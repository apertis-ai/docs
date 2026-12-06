---
title: "@apertis/cli"
---

# @apertis/cli

[`@apertis/cli`](https://www.npmjs.com/package/@apertis/cli) is a small terminal tool for the Apertis API gateway. See your usage and spend, inspect the live model catalog, and **benchmark latency, throughput, and real measured cost** across models — straight from your terminal.

GitHub: [apertis-ai/apertis-cli](https://github.com/apertis-ai/apertis-cli) · npm: `@apertis/cli`

## Installation

```bash
npm install -g @apertis/cli
```

Or run it without installing:

```bash
npx @apertis/cli usage
```

Requires Node.js 18+.

To save your key, export it to new terminals and install the Apertis skills for Claude Code, Codex and Cursor in one step, run `npx -y @apertis/cli@latest init`. See [One-line setup](/installation/one-line).

## Authentication

Get an API key from the [Apertis Dashboard](https://apertis.ai/setting?tab=keys), then provide it any of these ways (highest precedence first):

```bash
apertis --key sk-... usage          # 1. per-command flag
export APERTIS_API_KEY=sk-...       # 2. environment variable
apertis config set-key sk-...       # 3. saved to ~/.apertis/config.json (chmod 0600)
```

<aside class="admonition admonition-warning">
<p class="admonition-title">Security</p>

A key passed as a command argument (`--key`, `config set-key`) can be captured by shell history and process listings. On sensitive or shared machines, prefer `APERTIS_API_KEY` or the saved config file. The CLI never prints your full key — it is masked in all output and redacted from error messages.

</aside>

## Commands

### `apertis usage`

Your API key's lifetime usage and spend.

```bash
apertis usage
apertis usage --json
```

### `apertis models`

List available models, with optional filters.

```bash
apertis models
apertis models --owner openai
apertis models --search claude
apertis models --json
```

### `apertis benchmark <models...>`

Benchmark one or more models head-to-head. Reports client-measured latency (avg / p50), Apertis's **server-side** latency, throughput (tokens/sec), and the **actual measured cost** of the run.

```bash
apertis benchmark gpt-5.4-mini claude-sonnet-4-6
apertis benchmark gpt-5.4-mini -n 5 --prompt "Summarize the theory of relativity."
apertis benchmark gpt-5.4-mini --json
```

Cost is measured from your key's `used_quota_usd` (US dollars) delta over the run — so it reflects real spend rather than a pricing-table estimate. (Best-effort: concurrent use of the same key during a benchmark can inflate it.)

### `apertis config`

```bash
apertis config set-key sk-...       # save key (and optionally --base-url)
apertis config show                 # show saved config (key masked)
```

## Global flags

| Flag | Description |
|------|-------------|
| `-k, --key <key>` | API key (overrides env and config file) |
| `--base-url <url>` | API base URL (default `https://api.apertis.ai/v1`) |
| `--json` | Machine-readable JSON output |

## Links

- npm: [`@apertis/cli`](https://www.npmjs.com/package/@apertis/cli)
- Source: [github.com/apertis-ai/apertis-cli](https://github.com/apertis-ai/apertis-cli)
- Model list & pricing: [apertis.ai/pricing](https://apertis.ai/pricing)
