# ai-sdk-cost-calculator

Cost calculator for LLM API token, audio, image, video, and embedding usage across 17 providers (OpenAI, Anthropic, Google, xAI, DeepSeek, Perplexity, Mistral, Groq, Cerebras, Cohere, Together, Fireworks, OpenRouter, GLM, Qwen, Moonshot, and Meta) with support for long context pricing, prompt caching, reasoning tokens, time-of-use schedules, and tool-call auto-detection.

It has no dependencies and works with any client: pass a plain usage object
mapped from the official OpenAI, Anthropic or Google SDKs, an OpenAI-compatible
endpoint, or a raw HTTP response. If you use the
[Vercel AI SDK](https://sdk.vercel.ai/), `result.usage` and model instances
plug in directly, and `withCost`, the trackers and tool-call detection accept
its results as they are.

## Features

- **Multi-provider support**: 17 providers (OpenAI, Anthropic, Google Gemini, xAI Grok, DeepSeek, Perplexity, Mistral, Groq, Cerebras, Cohere, Together, Fireworks, OpenRouter, GLM, Qwen, Moonshot, Meta)
- **Tree-shakable subpath imports**: Import individual providers (`ai-sdk-cost-calculator/pricing/openai`), pricing registry (`ai-sdk-cost-calculator/pricing`), or request auto-detection (`ai-sdk-cost-calculator/detect`)
- **SDK-agnostic**: Plain `{ inputTokens, outputTokens, ... }` usage objects from any SDK or API ([without the AI SDK](#without-the-ai-sdk))
- **AI SDK helpers**: Use with `onFinish` callbacks via `withCost()` wrapper
- **Session tracking**: Track costs across multiple calls with `createCostAwareAI()`
- **Multi-model tracking**: Track costs across different models in a single tracker
- **Web search pricing**: Calculate costs for grounding/search features
- **Google Maps pricing**: Calculate costs for Google Maps API requests
- **Image generation pricing**: Calculate costs for DALL-E, Imagen, and other image models
- **Embedding pricing**: Calculate `embed()` / `embedMany()` costs with `calculateEmbeddingCost()`
- **Speech & transcription**: Calculate `generateSpeech()` (TTS) and `transcribe()` (STT) costs
- **Video generation**: Calculate `experimental_generateVideo()` costs (per-second / per-video)
- **Auto-detection**: Automatically detect web search/maps/image generation tool calls from results
- **Long context pricing**: Automatic tier-based pricing (e.g., Claude Sonnet 4.5 >200K tokens)
- **Prompt caching**: Separate pricing for cache reads and writes
- **Reasoning tokens**: Support for o1/o3/R1 reasoning model costs
- **Zero dependencies**: Nothing to install besides the package itself, AI SDK or not
- **TypeScript**: Full type definitions included, type-checked against the AI SDK

## Installation

```bash
npm install ai-sdk-cost-calculator
```

Ships ESM and CommonJS builds with type definitions for both, so `import`
and `require()` work in Node, bundlers and TypeScript (`node16`, `nodenext`
or `bundler` resolution).

No other packages are required. The AI SDK integration is structural: AI SDK
models, usage and results are accepted without `ai` being a dependency. The
types are checked against AI SDK 7 by the test suite, and AI SDK 6 usage
objects are read at runtime too.

## Quick Start

```typescript
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { calculateCost, formatCost } from "ai-sdk-cost-calculator";

const result = await generateText({
  model: openai("gpt-4o"),
  prompt: "Hello, world!",
});

const cost = calculateCost({
  model: "gpt-4o",
  usage: result.usage,
});

console.log(`Total cost: ${formatCost(cost.totalCost)}`);
// Output: Total cost: $0.000150
```

## Without the AI SDK

`calculateCost` takes a `TokenUsage` object. Every field is optional; give
`inputTokens` / `outputTokens` as totals (cached input and reasoning tokens
included) and add the details you have. Uncached input defaults to
`inputTokens - cacheReadTokens - cacheWriteTokens`, and text output to
`outputTokens - reasoningTokens`.

```typescript
interface TokenUsage {
  inputTokens?: number; // all input tokens, cached included
  outputTokens?: number; // all output tokens, reasoning included
  inputTokenDetails?: { noCacheTokens?: number; cacheReadTokens?: number; cacheWriteTokens?: number };
  outputTokenDetails?: { textTokens?: number; reasoningTokens?: number };
}
```

**OpenAI SDK (Responses API)**

```typescript
import OpenAI from "openai";
import { calculateCost } from "ai-sdk-cost-calculator";

const response = await new OpenAI().responses.create({ model: "gpt-6.2-sol", input: "Hello!" });
const u = response.usage!;

const cost = calculateCost({
  model: "gpt-6.2-sol",
  usage: {
    inputTokens: u.input_tokens,
    outputTokens: u.output_tokens,
    inputTokenDetails: { cacheReadTokens: u.input_tokens_details.cached_tokens },
    outputTokenDetails: { reasoningTokens: u.output_tokens_details.reasoning_tokens },
  },
});
```

**Anthropic SDK** (`input_tokens` excludes cached tokens)

```typescript
import Anthropic from "@anthropic-ai/sdk";

const message = await new Anthropic().messages.create({ model: "claude-opus-5-5", max_tokens: 1024, messages });
const u = message.usage;
const cacheRead = u.cache_read_input_tokens ?? 0;
const cacheWrite = u.cache_creation_input_tokens ?? 0;

const cost = calculateCost({
  model: "claude-opus-5-5",
  usage: {
    inputTokens: u.input_tokens + cacheRead + cacheWrite,
    outputTokens: u.output_tokens,
    inputTokenDetails: { noCacheTokens: u.input_tokens, cacheReadTokens: cacheRead, cacheWriteTokens: cacheWrite },
  },
});
```

**Google Gen AI SDK** (thinking tokens are reported separately)

```typescript
const m = response.usageMetadata!;
const thoughts = m.thoughtsTokenCount ?? 0;

const cost = calculateCost({
  model: "gemini-4-neon",
  usage: {
    inputTokens: m.promptTokenCount,
    outputTokens: (m.candidatesTokenCount ?? 0) + thoughts,
    inputTokenDetails: { cacheReadTokens: m.cachedContentTokenCount ?? 0 },
    outputTokenDetails: { reasoningTokens: thoughts },
  },
});
```

Tool fees work the same way: pass counts such as `webSearchRequests` or
`imageGenerations` alongside `usage`. `createTracker().add(model, usage)`
accumulates costs across calls, and the speech, transcription, embedding,
image, video and realtime calculators take plain numbers too.

## AI SDK Integration

### Using `withCost` with `onFinish`

The easiest way to track costs is with the `withCost` callback wrapper:

```typescript
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { withCost, formatCost } from "ai-sdk-cost-calculator";

const result = await generateText({
  model: openai("gpt-4o"),
  prompt: "Hello!",
  onFinish: withCost("gpt-4o", ({ cost, usage }) => {
    console.log(`Cost: ${formatCost(cost.totalCost)}`);
    console.log(`Tokens: ${usage.inputTokens} in, ${usage.outputTokens} out`);
  }),
});
```

You can also pass the model object directly:

```typescript
const model = openai("gpt-4o");

await generateText({
  model,
  prompt: "Hello!",
  onFinish: withCost(model, ({ cost }) => {
    console.log(`Cost: ${formatCost(cost.totalCost)}`);
  }),
});
```

### Using `getCost` for One-Shot Calculation

For simple post-hoc cost calculation:

```typescript
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { getCost, formatCost } from "ai-sdk-cost-calculator";

const result = await generateText({
  model: openai("gpt-4o"),
  prompt: "Hello!",
});

const cost = getCost("gpt-4o", result.usage);
console.log(`Cost: ${formatCost(cost.totalCost)}`);
```

### Using `createCostAwareAI` for Session Tracking

For tracking costs across multiple calls in a session:

```typescript
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
import { createCostAwareAI, formatCost } from "ai-sdk-cost-calculator";

const ai = createCostAwareAI({
  onCost: (model, cost) => {
    console.log(`[${model}] ${formatCost(cost.totalCost)}`);
  },
});

// First call
await generateText({
  model: openai("gpt-4o"),
  prompt: "Hello!",
  onFinish: ai.onFinish("gpt-4o"),
});

// Second call with different model
await generateText({
  model: anthropic("claude-sonnet-4-5"),
  prompt: "Hello!",
  onFinish: ai.onFinish("claude-sonnet-4-5"),
});

// Get totals
console.log(`Total: ${formatCost(ai.getTotal().totalCost)}`);
console.log(`Requests: ${ai.getRequestCount()}`);
console.log(`Models: ${ai.getModels().join(", ")}`);

// Reset when needed
ai.reset();
```

## Multi-Model Tracker

Track costs across multiple models in a single tracker instance.

```typescript
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
import { createTracker, formatCost } from "ai-sdk-cost-calculator";

const tracker = createTracker({
  onCost: (model, cost) => {
    console.log(`[${model}] Cost: ${formatCost(cost.totalCost)}`);
  },
});

// Use with onFinish callback
await generateText({
  model: openai("gpt-4o"),
  prompt: "Hello!",
  onFinish: tracker.onFinish("gpt-4o"),
});

await generateText({
  model: anthropic("claude-sonnet-4-5"),
  prompt: "Hello!",
  onFinish: tracker.onFinish("claude-sonnet-4-5", ({ cost, text }) => {
    console.log(`Response: ${text}, Cost: ${formatCost(cost.totalCost)}`);
  }),
});

// Or add usage manually
tracker.add("gpt-4o", result.usage, { webSearchRequests: 5 });

// Get per-model costs
for (const summary of tracker.getAllCosts()) {
  console.log(`${summary.model}: ${formatCost(summary.cost.totalCost)}`);
}

// Get total cost across all models
console.log(`Total: ${formatCost(tracker.getTotal().totalCost)}`);
console.log(`Requests: ${tracker.getTotalRequestCount()}`);
console.log(`Models: ${tracker.getModels().join(", ")}`);

// Reset when needed
tracker.reset();
```

## Web Search & Google Maps Costs

Calculate costs including web search/grounding and Google Maps features.

```typescript
const cost = calculateCost({
  model: "gemini-2.0-flash",
  usage: result.usage,
  webSearchRequests: 10,   // Number of web searches
  googleMapsRequests: 5,   // Number of Google Maps API calls
});

console.log(cost.webSearchCost);   // $0.14 for 10 searches
console.log(cost.googleMapsCost);  // $0.035 for 5 maps requests
```

### Native Search Pricing

Provider-executed web search is billed through the same `calculateCost()` path.
The calculator adds the provider's per-request tool fee; search-content tokens
reported in `usage` continue to use the model's normal token rates.

| Provider / verified model family | One Web search | Other native search | Notes |
| --- | ---: | ---: | --- |
| OpenAI GPT-6.2 Astra/Sol, GPT-6 Astra/Sol/Luna, GPT-6.1 Sol, GPT-5.6/5.5/5.4/5, GPT-4o/4.1, supported o-series | $0.010 | — | Search-content tokens billed at model rates |
| Anthropic Claude (all models in the native table) | $0.010 | — | Search-content tokens billed at model rates |
| Google Gemini 3.x / 4, Nano Banana and Robotics ER | $0.014 | Maps $0.014 | Per search query; includes Gemini 3.5 Flash-Lite |
| Google Gemini 2.5 | $0.035 | Maps $0.025 | Provider free allowance is not subtracted |
| xAI searchable Grok models | $0.005 | X $0.005/post, $0.010/profile; file/collections $0.0025 | Includes Grok 4.7 |
| Groq GPT-OSS 20B/120B | $0 | — | Browser Search is free during beta |
| Moonshot Kimi K3.1 Pro/K3/K2.7/K2.6/K2.5 | $0.005 | — | Successful calls only |
| Meta Muse Wonder/Spark/Ember | $0.0025 | — | Model API `web_search` tool |
| Perplexity Sonar defaults | $0.005 | Pro/Reasoning Pro $0.006 | Low-context default; higher tiers vary |

OpenAI's legacy non-reasoning `*-search-preview` models use $0.025 per search.
For the non-preview tool, GPT-4o-mini and GPT-4.1-mini also bill a fixed 8,000
input-token block per search. Provider free tiers and monthly allowances are not
subtracted automatically.

Since 2026-09-21, xAI X Search bills fetched posts and user profiles, not tool
calls. Pass `xSearchPosts` and `xSearchUserProfiles` to any cost entry point;
these counts replace the legacy `xSearchRequests` estimate, including when zero.
Include parent/quoted posts and all fetched profiles, not just citations.
Grok 4.7 requires fetched counts when X Search calls are reported. Older Grok
entries retain their legacy per-call estimate when these counts are omitted.

Search tools whose price is selected per request rather than per model are not
written into a model's fixed pricing record. This includes Groq Compound's
Basic/Advanced choice, OpenRouter search-engine selection, and Vercel AI Gateway
search tools; use `customPricing` when you need to pin one of those variants.

### Auto-Detection from Tool Calls

Automatically detect web search and Google Maps usage from AI SDK results:

```typescript
import { createTracker } from "ai-sdk-cost-calculator";

const tracker = createTracker();

await generateText({
  model: google("gemini-2.0-flash"),
  prompt: "Find coffee shops near Tokyo Station",
  tools: { web_search: mySearchTool, places: myPlacesTool },
  onFinish: tracker.onFinish("gemini-2.0-flash", undefined, {
    webSearchTools: [],  // Use default tool names for detection
  }),
});

// Or add custom tool names
await generateText({
  model: openai("gpt-4o"),
  prompt: "Search the web",
  tools: { my_custom_search: customSearchTool },
  onFinish: tracker.onFinish("gpt-4o", undefined, {
    webSearchTools: ["my_custom_search"],  // Add to defaults
  }),
});
```

#### Using `detectRequestsFromResult` Directly

```typescript
import { detectRequestsFromResult, calculateCost } from "ai-sdk-cost-calculator";

const result = await generateText({
  model: google("gemini-2.0-flash"),
  prompt: "What's the weather?",
  tools: { web_search: searchTool },
});

// Detect tool usage
const { webSearchRequests, googleMapsRequests } = detectRequestsFromResult(result, {
  model: "gemini-2.0-flash",       // Pass the model for correct grounding billing
  webSearchTools: ["my_search"],   // Optional: add custom tool names
});

const cost = calculateCost({
  model: "gemini-2.0-flash",
  usage: result.usage,
  webSearchRequests,
  googleMapsRequests,
});
```

> **Pass `model` when detecting Google Search grounding.** Google bills grounding
> differently by model family: **Gemini 3 and newer** (including Gemini 4 and
> Nano Banana) are charged **per search query** ($14/1k), while
> **Gemini 2.5 / 2.0 / 1.5** (and the same models on
> **Vertex AI**) are charged **once per grounded prompt** ($35/1k for 2.5),
> regardless of how many queries the model issued internally. Detection reads
> grounding metadata from `providerMetadata.google` (`@ai-sdk/google`) **and**
> `providerMetadata.googleVertex` / `providerMetadata.vertex`
> (`@ai-sdk/google-vertex`), so Vertex AI is covered. Without `model` it falls
> back to the conservative per-prompt count. The `withCost` / `getCost` /
> tracker integrations pass the model automatically.

#### Default Tool Names

The following tool names are detected by default:

**Web Search**: `web_search`, `webSearch`, `google_search`, `googleSearch`, `grounding`, `web_search_preview`, `tavily_search`, `brave_search`, `bing_search`, `duckduckgo_search`

**Google Maps**: `google_maps`, `googleMaps`, `place_search`, `placeSearch`, `geocode`, `places`

### Pricing by Provider

| Provider       | Model            | Web Search (/1k) | Google Maps (/1k) | Notes                  |
| -------------- | ---------------- | ---------------- | ----------------- | ---------------------- |
| **OpenAI**     | GPT-4o, GPT-4.1  | $10              | -                 | + tokens at model rate |
| **OpenAI**     | GPT-4o-mini      | $10              | -                 | + 8k tokens per search |
| **Google**     | Gemini Flash     | $14              | $7                | Grounding with Google  |
| **Google**     | Gemini Pro       | $35              | $7                | Grounding with Google  |
| **xAI**        | Grok models      | $5               | -                 | Web Search / X Search  |
| **Perplexity** | Sonar            | $5               | -                 | Search-native          |
| **Perplexity** | Sonar Pro        | $6               | -                 | Search-native          |

## Image Generation Costs

Calculate costs for image generation models (GPT Image, DALL-E, Imagen).

### GPT Image 2.5

`gpt-image-2.5-sunburst` and `gpt-image-2.5-flare` use actual token usage.
Both have the following **standard** rates (USD per 1M tokens), verified
2026-09-10 against [OpenAI image pricing](https://developers.openai.com/api/docs/pricing#image-generation):

| Text input | Cached text input | Image input | Cached image input | Image output |
| ---------- | ----------------- | ----------- | ------------------ | ------------ |
| $5         | $1.25             | $8          | $2                 | $30          |

```typescript
const cost = calculateCost({
  model: "gpt-image-2.5-sunburst", // or "gpt-image-2.5-flare"
  usage: {
    inputTokens: 3500,
    outputTokens: 4000,
    totalTokens: 7500,
    inputTokenDetails: {
      noCacheTokens: 3000,  // 1000 text + 2000 image tokens
      cacheReadTokens: 500, // 300 text + 200 image tokens
      cacheWriteTokens: 0,
    },
    outputTokenDetails: { textTokens: 4000, reasoningTokens: 0 },
  },
  imageInputTokens: 2000,     // Non-cached image input only
  imageCacheReadTokens: 200, // Subset of cacheReadTokens
});

console.log(cost.imageGenerationCost); // $0.12
console.log(cost.totalCost);           // $0.141775
```

Use your response's token counts in place of these example values. For Image 2.5,
all non-reasoning output tokens are billed as image output, even though AI SDK's
generic output pool is named `textTokens`. `imageGenerations` is optional and
does not add another charge. Cached image input is included in `cacheReadCost`.

The models can consume different numbers of tokens at the same quality and size,
including `xhigh`, `max`, and `auto` settings. Passing only image count and size
without output usage throws an error for Image 2.5. See the
[image generation guide](https://developers.openai.com/api/docs/guides/image-generation#cost-and-latency).
When using the Responses API image-generation tool, calculate the main model's
usage and the image model's usage separately.

For earlier GPT Image models and Gemini image models, pass `imageOutputTokens`
to use actual output consumption instead of per-image estimates. These tokens
must be included in `usage.outputTokens`; the calculator subtracts them from the
regular output charge. An explicit zero also overrides the estimate. Image token
modifiers work with `calculateCost`, `getCost`, `withCost`, `createCostAwareAI`,
and `createTracker`.

### Per-image estimates for earlier models

```typescript
const cost = calculateCost({
  model: "gpt-image-2",
  usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
  imageGenerations: 2,          // Number of images
  imageSize: "high-1024x1024",  // {quality}-{size}; omit → medium 1024x1024
});

console.log(cost.imageGenerationCost); // $0.422 for 2 high-quality images
```

Earlier GPT Image models offer per-image estimates by **quality** (`low`/`medium`/`high`) and
**size** (`1024x1024`, `1024x1536`, `1536x1024`). Pass `imageSize` as
`"{quality}-{size}"` (e.g. `"high-1536x1024"`). A bare size (`"1024x1024"`) or
omitting `imageSize` estimates medium quality for backwards compatibility;
the API's `auto` setting can vary. For image **edits**, reference
images are billed as image input tokens — pass `imageInputTokens` to charge them
at the model's image input rate.

### Image Generation Pricing

GPT Image — per image, USD (`low` / `medium` / `high`):

| Model             | 1024x1024              | 1024x1536 · 1536x1024   | Image out /1M |
| ----------------- | ---------------------- | ----------------------- | ------------- |
| gpt-image-2       | 0.006 / 0.053 / 0.211  | 0.005 / 0.041 / 0.165   | $30           |
| gpt-image-1.5     | 0.009 / 0.034 / 0.133  | 0.013 / 0.050 / 0.200   | $32           |
| gpt-image-1 ⚠️     | 0.011 / 0.042 / 0.167  | 0.016 / 0.063 / 0.250   | $40           |
| gpt-image-1-mini  | 0.005 / 0.011 / 0.036  | 0.006 / 0.015 / 0.052   | $8            |

⚠️ `gpt-image-1` deprecates 2026-10-23. Source: [OpenAI image generation guide](https://developers.openai.com/api/docs/guides/image-generation).

Legacy / other providers — per image (flat by size):

| Provider   | Model             | Default (/image) | Size Options                                      |
| ---------- | ----------------- | ---------------- | ------------------------------------------------- |
| **OpenAI** | DALL-E 3          | $0.04            | 1024x1024: $0.04, 1024x1792: $0.08, hd-*: $0.08-$0.12 |
| **OpenAI** | DALL-E 2          | $0.02            | 1024x1024: $0.02, 512x512: $0.018, 256x256: $0.016 |
| **Google** | Imagen 3          | $0.04            | 1024x1024: $0.04, 1536x1536: $0.08                |
| **Google** | Imagen 3 Fast     | $0.02            | 1024x1024: $0.02, 1536x1536: $0.04                |
| **Meta**   | Muse Image 1.0    | $0.01            | Flat for every size, generation or edit           |

### Auto-Detection for Image Generation

```typescript
await generateText({
  model: openai("gpt-4o"),
  prompt: "Generate an image of a cat",
  tools: { generate_image: myImageGenTool },
  onFinish: tracker.onFinish("gpt-4o", undefined, {
    imageGenerationTools: [],  // Use default tool names
  }),
});

// Custom tool names
onFinish: tracker.onFinish("gpt-4o", undefined, {
  imageGenerationTools: ["my_dalle_tool"],
})
```

**Default Image Generation Tool Names**: `generate_image`, `generateImage`, `image_generation`, `imageGeneration`, `create_image`, `createImage`, `dall_e`, `dalle`, `imagen`, `stable_diffusion`, `text_to_image`, `textToImage`

## Realtime / Live Sessions

Realtime and Live models (AI SDK `experimental_useRealtime`, OpenAI Realtime,
Gemini Live, xAI Grok Voice) report usage split by modality — text, audio,
image, and video tokens are each billed at different rates, and some providers
offer per-minute billing as an alternative to per-token.

Use `calculateRealtimeCost` for a one-shot total, or `createRealtimeCostTracker`
to accumulate cost across a session as usage events stream in.

```typescript
import { calculateRealtimeCost } from "ai-sdk-cost-calculator";

const cost = calculateRealtimeCost({
  model: "gemini-3.1-flash-live-preview",
  usage: {
    inputTextTokens: 1_000,
    inputAudioTokens: 12_000,   // billed at the audio input rate ($3/1M)
    inputImageTokens: 500,      // billed at the image input rate ($1/1M)
    outputTextTokens: 800,
    outputAudioTokens: 6_000,   // billed at the audio output rate ($12/1M)
  },
  webSearchRequests: 3,         // Google Search grounding ($14/1k)
});

console.log(cost.audioInputCost, cost.audioOutputCost, cost.totalCost);
```

### Per-minute billing

Live APIs may bill audio and image/video by wall-clock minutes instead of
tokens. Supply the `*Minutes` fields and the matching modality is billed at
`minutes × rate`. Still pass the modality token counts so those tokens are
excluded from the text charge.

```typescript
const cost = calculateRealtimeCost({
  model: "gemini-3.1-flash-live-preview",
  usage: {
    inputAudioTokens: 100_000,
    inputAudioMinutes: 10,      // 10 min × $0.005 = $0.05 (instead of per-token)
    outputAudioTokens: 50_000,
    outputAudioMinutes: 5,      // 5 min × $0.018 = $0.09
  },
});
```

### Session tracking

```typescript
import { createRealtimeCostTracker } from "ai-sdk-cost-calculator";

const tracker = createRealtimeCostTracker({
  model: "gpt-realtime",
  costMultiplier: 1.2, // optional markup
});

// Feed each realtime usage event (a delta) as it arrives:
tracker.addUsage({ inputAudioTokens: 2_000, outputAudioTokens: 1_000 });
tracker.addUsage({ inputAudioTokens: 1_500, outputAudioTokens: 800 });

console.log(tracker.getTotalCost().totalCost);
console.log(tracker.getTotalUsage()); // accumulated per-modality tokens/minutes
```

Wire it into the AI SDK realtime hook by forwarding usage events from the
session to `tracker.addUsage`.

**Realtime models with modality pricing**: `gemini-3.1-flash-live-preview`,
`gemini-2.5-flash-native-audio-preview-12-2025`, `gemini-3.5-live-translate-preview`,
`gpt-realtime`, `gpt-realtime-2`, `gpt-realtime-mini`, `gpt-4o-realtime-preview`,
`grok-voice` (pricing unconfirmed).

## Embeddings

`embed()` and `embedMany()` report usage as `{ tokens }` (AI SDK
`EmbeddingModelUsage`), a shape `calculateCost` cannot price. Use
`calculateEmbeddingCost` — embeddings are billed input-only.

```typescript
import { embedMany } from "ai";
import { openai } from "@ai-sdk/openai";
import { calculateEmbeddingCost } from "ai-sdk-cost-calculator";

const { embeddings, usage } = await embedMany({
  model: openai.textEmbedding("text-embedding-3-small"),
  values: chunks,
});

const cost = calculateEmbeddingCost({
  model: "text-embedding-3-small",
  usage, // or a raw token count
});
console.log(cost.totalCost);
```

Accumulate across many calls with `createEmbeddingCostTracker`:

```typescript
import { createEmbeddingCostTracker } from "ai-sdk-cost-calculator";

const tracker = createEmbeddingCostTracker({ model: "text-embedding-3-small" });
tracker.addUsage(result1.usage);
tracker.addUsage(result2.usage);
console.log(tracker.getTotalCost().totalCost, tracker.getTotalTokens());
```

**Embedding models with pricing**: OpenAI `text-embedding-3-small` /
`text-embedding-3-large` / `text-embedding-ada-002`, Google `gemini-embedding-2`,
Cohere `embed-v4.0` / `embed-english-v3.0` / `embed-multilingual-v3.0`, Mistral
`mistral-embed` / `codestral-embed`, Perplexity `pplx-embed-*`.

Cohere `embed-v5.0-pro` / `embed-v5.0-fast` were
[released on 2026-09-30](https://docs.cohere.com/changelog/embed-v5).
Their public [pricing page](https://cohere.com/pricing) lists instance rates,
without a verified per-token API rate. Pass your contracted token rate via
`customPricing` to `calculateEmbeddingCost()` for these models.

## Speech (TTS) & Transcription (STT)

`generateSpeech()` and `transcribe()` results carry no `usage` object, so cost
is derived from the input. TTS is billed per input character (`tts-1`) or per
token (`gpt-4o-mini-tts`); transcription is billed per minute of audio
(`whisper-1`, using the result's `durationInSeconds`) or per token
(`gpt-4o-transcribe`).

```typescript
import { generateSpeech, transcribe } from "ai";
import { openai } from "@ai-sdk/openai";
import {
  calculateSpeechCost,
  calculateTranscriptionCost,
} from "ai-sdk-cost-calculator";

// Text-to-speech — billed per input character
const text = "Hello, world!";
await generateSpeech({ model: openai.speech("tts-1"), text });
const ttsCost = calculateSpeechCost({ model: "tts-1", text });

// Speech-to-text — billed per minute of audio
const transcript = await transcribe({
  model: openai.transcription("whisper-1"),
  audio,
});
const sttCost = calculateTranscriptionCost({
  model: "whisper-1",
  durationInSeconds: transcript.durationInSeconds,
});
```

Use `createSpeechCostTracker` / `createTranscriptionCostTracker` to accumulate
across many calls.

**Models with pricing**: OpenAI `tts-1` / `tts-1-hd` / `gpt-4o-mini-tts`,
`whisper-1` / `gpt-4o-transcribe` / `gpt-4o-mini-transcribe`, Groq
`whisper-large-v3` / `whisper-large-v3-turbo`, Google Gemini TTS models,
Qwen Audio 3.1 ASR Flash / Filetrans / Message / Streaming, Meta
`muse-voice-transcribe-1.0` ($0.18/hour, streaming or not).

Gemini 3.8 Flash TTS and Flash-Lite TTS accept `textTokens` and `audioTokens`
in `calculateSpeechCost()`. Standard prices are $0.50/1M text input and $9/$6
per 1M audio output tokens; `-batch` entries use half these token rates.
Cached input costs $0.125/1M ($0.0625 in batch), with $0.50/1M token-hours
storage. Use `calculateCost()` with token details and `cacheStorageTokenHours`
when billing caching. These introductory rates last through 2026-12-31;
published rates double on 2027-01-01 and must be overridden or updated then.
[Google pricing](https://ai.google.dev/gemini-api/docs/pricing), verified 2026-10-01.

## Video Generation

`experimental_generateVideo()` returns no `usage` — video length lives in
`providerMetadata`. Cost is billed per second (Google Veo) or per video, from
the `duration` and `n` you requested.

```typescript
import { experimental_generateVideo as generateVideo } from "ai";
import { vertex } from "@ai-sdk/google-vertex";
import { calculateVideoCost } from "ai-sdk-cost-calculator";

const { videos } = await generateVideo({
  model: vertex.video("veo-3.0-generate-001"),
  prompt: "A cat walking on a treadmill",
  duration: 8,
});

const cost = calculateVideoCost({
  model: "veo-3.0-generate-001",
  seconds: 8,
  videos: videos.length,
});
```

Use `createVideoCostTracker` to accumulate across calls, and `customPricing`
(with `videoGenerationPerSecond` or `videoGenerationPerVideo`) for models not
in the registry.

**Models with pricing**: Google `veo-2.0-generate-001` ($0.35/s), `veo-3.0` /
`veo-3.1` (`-generate-001` $0.40/s, `-fast-generate-001` $0.15/s).

## API Reference

### `calculateCost(options)`

Calculate the cost for a single API request.

```typescript
import { calculateCost } from "ai-sdk-cost-calculator";

const cost = calculateCost({
  model: "claude-sonnet-4-5",
  usage: {
    inputTokens: 1000,
    outputTokens: 500,
    inputTokenDetails: {
      noCacheTokens: 700,
      cacheReadTokens: 200,
      cacheWriteTokens: 100,
    },
    outputTokenDetails: {
      textTokens: 500,
      reasoningTokens: 0,
    },
  },
  webSearchRequests: 5,
});
```

#### Options

| Property             | Type                 | Required | Description                                                |
| -------------------- | -------------------- | -------- | ---------------------------------------------------------- |
| `model`              | `ModelLike`          | Yes      | Model ID (e.g., `"gpt-4o"`) or any object with `modelId`   |
| `usage`              | `TokenUsage`         | Yes      | AI SDK `result.usage` or a [plain usage object](#without-the-ai-sdk) |
| `customPricing`      | `ModelPricing`       | No       | Override default pricing                                   |
| `webSearchRequests`  | `number`             | No       | Number of web search requests                              |
| `googleMapsRequests` | `number`             | No       | Number of Google Maps API requests                         |

#### Return Value: `CostBreakdown`

| Property         | Type      | Description                                  |
| ---------------- | --------- | -------------------------------------------- |
| `inputCost`      | `number`  | Cost for input tokens (excluding cache)      |
| `outputCost`     | `number`  | Cost for output tokens (excluding reasoning) |
| `cacheReadCost`  | `number`  | Cost for cached input tokens                 |
| `cacheWriteCost` | `number`  | Cost for writing to cache                    |
| `reasoningCost`  | `number`  | Cost for reasoning tokens                    |
| `webSearchCost`  | `number`  | Cost for web search requests                 |
| `googleMapsCost` | `number`  | Cost for Google Maps API requests            |
| `totalCost`      | `number`  | Sum of all costs                             |
| `currency`       | `"USD"`   | Always USD                                   |
| `isLongContext`  | `boolean` | Whether long context pricing was applied     |

### `createTracker(options?)`

Create a multi-model cost tracker.

```typescript
import { createTracker } from "ai-sdk-cost-calculator";

const tracker = createTracker({
  customPricing: {
    "my-model": { inputPer1MTokens: 1, outputPer1MTokens: 2 },
  },
  onCost: (model, cost) => console.log(model, cost.totalCost),
});

// Methods
tracker.onFinish(model, callback?, options?);  // Create onFinish callback
tracker.add(model, usage, options?);           // Add usage, returns CostBreakdown
tracker.getModel(model);                       // Get ModelCostSummary for a model
tracker.getModels();                           // Get all tracked model names
tracker.getAllCosts();                         // Get all ModelCostSummary[]
tracker.getTotal();                            // Get total CostBreakdown
tracker.getTotalRequestCount();                // Get total request count
tracker.resetModel(model);                     // Reset specific model
tracker.reset();                               // Reset all
```

### `createCostTracker(options)`

Track cumulative costs for a single model.

```typescript
import { createCostTracker } from "ai-sdk-cost-calculator";

const tracker = createCostTracker({ model: "gpt-4o" });

tracker.addUsage(result1.usage);
tracker.addUsage(result2.usage);

console.log(tracker.getTotalCost().totalCost);
tracker.reset();
```

### `withCost(model, callback?, options?)`

Create an `onFinish` callback wrapper that adds cost calculation.

```typescript
import { withCost } from "ai-sdk-cost-calculator";

await generateText({
  model: openai("gpt-4o"),
  prompt: "Hello!",
  onFinish: withCost("gpt-4o", ({ cost, usage, text }) => {
    console.log(`Cost: $${cost.totalCost}`);
  }),
});
```

| Parameter  | Type                      | Required | Description                          |
| ---------- | ------------------------- | -------- | ------------------------------------ |
| `model`    | `LanguageModel \| string` | Yes      | Model ID or AI SDK model instance    |
| `callback` | `function`                | No       | Called with result + cost breakdown  |
| `options`  | `CostAwareOptions`        | No       | Custom pricing, web search, onCost   |

### `getCost(model, usage, options?)`

One-shot cost calculation from AI SDK result.

```typescript
import { getCost } from "ai-sdk-cost-calculator";

const result = await generateText({ model: openai("gpt-4o"), prompt: "Hello!" });
const cost = getCost("gpt-4o", result.usage);
// or: getCost(openai("gpt-4o"), result.usage)
```

| Parameter | Type                      | Required | Description                         |
| --------- | ------------------------- | -------- | ----------------------------------- |
| `model`   | `ModelLike`               | Yes      | Model ID or AI SDK model instance   |
| `usage`   | `TokenUsage`              | Yes      | AI SDK usage or plain usage object  |
| `options` | `CostAwareOptions`        | No       | Custom pricing, web search, onCost  |

### `createCostAwareAI(options?)`

Create a cost-tracking helper for use across multiple AI SDK calls.

```typescript
import { createCostAwareAI } from "ai-sdk-cost-calculator";

const ai = createCostAwareAI({
  customPricing: { "my-model": { inputPer1MTokens: 1, outputPer1MTokens: 2 } },
  onCost: (model, cost, usage) => console.log(`[${model}] $${cost.totalCost}`),
});

// Use with onFinish
await generateText({
  model: openai("gpt-4o"),
  onFinish: ai.onFinish("gpt-4o"),
});

// Or calculate directly
const cost = ai.calculate("gpt-4o", result.usage);

// Methods
ai.onFinish(model, callback?, options?);  // Create onFinish callback
ai.calculate(model, usage, options?);     // Calculate and track cost
ai.getModel(model);                       // Get CostBreakdown for a model
ai.getModels();                           // Get all tracked model names
ai.getTotal();                            // Get total CostBreakdown
ai.getRequestCount();                     // Get total request count
ai.reset();                               // Reset all tracking
```

### `getModelId(model)`

Extract model ID from AI SDK model or string.

```typescript
import { getModelId } from "ai-sdk-cost-calculator";
import { openai } from "@ai-sdk/openai";

getModelId("gpt-4o");           // "gpt-4o"
getModelId(openai("gpt-4o"));   // "gpt-4o"
```

### `formatCost(cost, decimals?)`

Format a cost value as a currency string.

```typescript
formatCost(0.0015);      // "$0.001500"
formatCost(0.0015, 4);   // "$0.0015"
```

### `formatCostBreakdown(breakdown, decimals?)`

Format a full cost breakdown as a multi-line string.

```typescript
const output = formatCostBreakdown(cost);
// Input:        $0.002400
// Cache Read:   $0.000060
// Output:       $0.007500
// Web Search:   $0.050000
// Google Maps:  $0.007000
// Total:        $0.066960
```

### `calculateStreamCost(streamResult, options)`

Calculate cost from a streaming response.

```typescript
import { streamText } from "ai";
import { calculateStreamCost, formatCost } from "ai-sdk-cost-calculator";

const stream = await streamText({
  model: openai("gpt-4o"),
  prompt: "Write a haiku",
});

const cost = await calculateStreamCost(stream, {
  model: "gpt-4o",
  onCost: (cost, usage) => {
    console.log(`Stream completed: ${formatCost(cost.totalCost)}`);
  },
});
```

### `detectRequestsFromResult(result, options?)`

Detect web search and Google Maps tool calls from an AI SDK result.

```typescript
import { detectRequestsFromResult } from "ai-sdk-cost-calculator";

const result = await generateText({
  model: google("gemini-2.0-flash"),
  prompt: "Find restaurants",
  tools: { web_search: searchTool, places: placesTool },
});

// Pass `model` so Google Search grounding is billed per the model's family
// (Gemini 3+ = per query, Gemini 2.5/2.0/1.5 + Vertex = per grounded prompt).
const { webSearchRequests, googleMapsRequests } = detectRequestsFromResult(result, {
  model: "gemini-2.0-flash",
});

// With custom tool names (added to defaults)
const detected = detectRequestsFromResult(result, {
  model: "gemini-2.0-flash",
  webSearchTools: ["my_search", "custom_tavily"],
  googleMapsTools: ["location_finder"],
});
```

| Parameter              | Type                  | Required | Description                                |
| ---------------------- | --------------------- | -------- | ------------------------------------------ |
| `result`               | `ResultWithToolCalls` | Yes      | AI SDK result with toolCalls/steps         |
| `options.model`            | `LanguageModel \| string` | No   | Model id — required for correct grounding billing |
| `options.webSearchTools`   | `string[]`        | No       | Additional tool names to count as search   |
| `options.googleMapsTools`  | `string[]`        | No       | Additional tool names to count as maps     |

### `withDetectedRequests(result, options?)`

Convenience wrapper that returns detected requests for spreading into `calculateCost`.

```typescript
import { withDetectedRequests, calculateCost } from "ai-sdk-cost-calculator";

const cost = calculateCost({
  model: "gemini-2.0-flash",
  usage: result.usage,
  ...withDetectedRequests(result, { model: "gemini-2.0-flash" }),
});

// With custom tool names
const cost2 = calculateCost({
  model: "gemini-2.0-flash",
  usage: result.usage,
  ...withDetectedRequests(result, {
    model: "gemini-2.0-flash",
    webSearchTools: ["my_search"],
  }),
});
```

## Supported Models

### OpenAI

- GPT-6.2 Astra ($8/$40 input/output, $0.40 cached input, $10 cache write;
  >272K uses $16/$60, $0.80 cached input, $20 cache write per 1M tokens) and
  GPT-6.2 Sol (GPT-6.1 Sol's rates)
- GPT-6.2 Astra for Law (GPT-6.2 Astra's rates; promotional pricing through
  2026-12-31)
- Healthcare configurations `gpt-6.2-astra-healthcare`, `gpt-6.2-sol-healthcare`,
  `gpt-6-astra-healthcare` and `gpt-6.1-sol-healthcare` (base models' rates,
  promotional through 2026-12-31; medical search is not priced)
- GPT-6 Astra, Sol, Luna (including cache reads/writes and >272K long context pricing)
- GPT-6.1 Sol ($2/$10 input/output, $0.10 cached input, $2.50 cache write;
  >272K uses $4/$15, $0.20 cached input, $5 cache write per 1M tokens)
- GPT-6.1 Terra ($1/$5 input/output, $0.05 cached input, $1.25 cache write;
  >272K uses $2/$7.50, $0.10 cached input, $2.50 cache write per 1M tokens)
- GPT-6 Cyber and GPT-6 Rosalind (trusted access, >272K long context
  pricing; Rosalind's $10/$50 is promotional through 2026-12-31) and GPT-6
  Astra for Law (promotional pricing through 2026-12-31)
- GPT-5.5 Cyber (also as `gpt-5.5-cyber-preview`) and GPT-Rosalind Research /
  Discovery (trusted access)
- GPT-Live 1.1 and 1 (active session duration billing; $0.02/min standby is
  not modeled)
- GPT-5.6 Sol ($5/$30 since its promotion ended on 2026-11-30), Terra, Luna,
  Cyber; `gpt-5.6` and Daybreak aliases
- GPT-5.5, GPT-5.4, GPT-5.2, GPT-5.1, GPT-5 and their registered variants
  (GPT-5, 5 Mini / Nano / Pro, o3 and o3-pro shut down 2026-12-11)
- GPT Image 2.6 / 2.5 Sunburst / Flare, GPT Image 2 / 1.5 / 1 / 1 Mini, ChatGPT
  Image (1.5, 1 Mini and ChatGPT Image shut down 2026-12-01)
- GPT-4o, GPT-4o-mini
- GPT-4.1, GPT-4.1-mini, GPT-4.1-nano
- GPT-4 Turbo, GPT-4, GPT-4-32k
- GPT-3.5 Turbo
- o1, o1-mini, o1-pro, o1-preview
- o3, o3-mini, o3-pro
- o4-mini

### Anthropic

- Claude Fable 5.2 / Mythos 5.2 ($8/$40 input/output, $0.20 cache read,
  $10 cache write; full 1M context at standard rates)
- Claude Fable 5.1 / 5, Mythos 5.1 / 5 (Fable 5.1 and Mythos 5.1 use the
  0.025x cache-hit rate)
- Claude Opus 5.5 (0.05x cache-hit rate), Opus 5, Opus 4.8, Sonnet 5
- Claude Sonnet 5.5 ($2/$10 input/output, $0.10 cache read, $2.50 cache write;
  full 1M context at standard rates)
- Claude Haiku 5.5 ($0.10/$0.50 input/output; prompts over 100K tokens bill
  $0.50/$2.50)
- Claude Opus 4.5, Sonnet 4.5, Haiku 4.5
- Claude Opus 4.1, Sonnet 4, Opus 4
- Claude 3.5 Sonnet, 3.5 Haiku
- Claude 3 Opus, 3 Sonnet, 3 Haiku
- All dated variants (e.g., `claude-3-5-sonnet-20241022`)

### Google Gemini

- Gemini 4 Neon ($3/$15 input/output, $0.15 cache read; one rate across the
  1M window)
- Gemini 4 Carbon ($4/$20, $0.20 cache read since the intro rates ended on
  2026-12-01) and Gemini 4 Hydrogen ($1.50/$7.50, $0.075 cache read)
- Gemini Decision 1 (`gemini-decision-1`, $0.10/1M input, no output tokens)
- Gemini 4 Argon ($4/$20 input/output and $0.20 cache read since 2026-12-01;
  one rate across the 1M window; routes to Carbon from 2026-12-15)
- Gemini 4 Live and Live Translate (priced as 3.8 Live / 3.5 Live Translate)
- Gemini 3.8 Flash, 3.8 Live, 3.8 Live Extended Thinking
- Nano Banana 3 (`gemini-nano-banana-3`, 1K to 8K per-size image pricing) and
  Nano Banana 2.1
- Genie 4 (`genie-4`, $17.50/1M video output at 5,760 tokens/second)
- Gemini 3.8 Flash TTS / Flash-Lite TTS, including batch pricing
- Gemini 3.5 Transcribe / Transcribe Live, Gemini Omni 1.2 / 1.1 Flash (1.1
  bills at 1.2 rates since 2026-12-03)
- Gemini 3 Pro, 3 Flash
- Gemini 2.5 Flash-Lite. `gemini-2.5-pro` and `gemini-2.5-flash` have routed
  to Gemini 3.8 Flash and 3.5 Flash-Lite since 2026-12-01 and use those token
  rates; grounding keeps the 2.5 per-prompt fees until Google publishes
  otherwise (Vertex callers need `customPricing`)
- Gemini 2.0 Flash, 2.0 Flash-Lite
- Gemini 1.5 Pro, 1.5 Flash, 1.5 Flash-8B

### xAI Grok

- Grok 4.7, 4.6, 4.5, 4.3, and 4.20
- Grok Build 0.1
- Grok Imagine Image 2.0 and Grok Voice Transcribe 2.0 / 1.0
- Grok Voice 3.0 (`grok-voice-latest`), 2.0, and Think Fast 2.0
- Grok TTS ($15/1M characters) and Grok Imagine Video 1.5 Lite
- Grok 4, Grok 4-0709
- Grok 4 Fast (reasoning/non-reasoning)
- Grok 4.1 Fast (reasoning/non-reasoning)
- Grok Code Fast
- Grok 3, Grok 3-mini
- Grok 2, Grok 2 Vision

Grok 4.7 standard pricing is $2 input / $6 output / $0.50 cached input per 1M
tokens. At **200,000 or more input tokens**, rates are $4 / $12 / $1 for the
whole request, including reasoning output. These are global endpoint rates;
regional and priority premiums are not applied automatically. Grok 4.7 Fast
is only available through Cursor and Grok Build, without a public xAI API model
ID. Sources: [API pricing](https://docs.x.ai/developers/pricing) and
[release notes](https://docs.x.ai/developers/release-notes), verified 2026-09-22.

### DeepSeek (15 models)

- DeepSeek V4.1 Flash (`deepseek-flash`, `deepseek-v4.1-flash`, and the legacy
  `deepseek-v4-flash` / `deepseek-v4-flash-vision-exp` names)
- DeepSeek V4 Pro (`deepseek-v4-pro`, served as V4-Pro-0813 at $1.32/$3.96)
- DeepSeek Chat (V3, V3.2)
- DeepSeek Reasoner (R1)
- DeepSeek R1 Distill variants
- DeepSeek Coder

DeepSeek rates are the peak-hour prices (01:00-04:00 and 06:00-10:00 UTC,
Monday-Friday, excluding Chinese public holidays). Off-peak requests are
billed at 50% of these rates; see [Time-of-Use Pricing](#time-of-use-pricing).

### Qwen, GLM, and other providers

- Qwen4 Max (`qwen4-max`, $1.50/$4.50, $0.075 cache read, $1.875 cache write)
  and Qwen4 35B-A3B (`qwen4-35b-a3b`, $0.06/$0.36, $0.003 cache read, $0.075
  cache write)
- Qwen `decision-model` ($0.042/1M input) and Qwen Audio 3.1 Live
  (`qwen-audio-3.1-live`, $0.000710 per session second via
  `sessionDurationSeconds`)
- GLM-5.4 (`glm-5.4`, $1.40/$4.40, $0.26 cache read) and Mistral-hosted
  `zai-glm-5-4` ($0.14 cache read)
- Qwen3.8 Max / Flash (including `qwen3.8-max-0902`), Qwen3.7 Max / Plus,
  Qwen3.6 Plus / Flash, and the Qwen3 family
- Qwen3.8 2.4T-A95B / 27B, Omni Flash / Omni Flash Realtime
- Qwen Audio 3.1 Realtime Plus and ASR Flash / Filetrans / Message / Streaming
- `decision-model-preview` (free; goes offline 2026-12-14)
- GLM-5.3, GLM-5.3-Flash / FlashX / FlashX-Legal, GLM-OCR, and the GLM-5 / 4.x families
- Mistral Large 4 ($0.70/$2.10), Medium 3.5 (`mistral-medium-3` alias),
  Voxtral 3 TTS / Transcribe, and Mistral-hosted `zai-glm-5-3` /
  `zai-glm-5-3-flash` and DeepSeek V4.1 Flash 1017 (Mistral cache rates)
- Mistral, Groq, Cerebras, Cohere, Together, Fireworks, Moonshot, OpenRouter
- Kimi K3.1 Pro / Pro Highspeed and Kimi K3 (5m-TTL cache writes at the input
  rate)
- Hosted Kimi K3.1 Pro / K3, DeepSeek V4.1 Flash / V4 Pro 0813, GLM-5.3 /
  5.3 Flash / 5.2, Qwen3.8 Max / Flash / 27B, Qwen3.7 Max / Plus, Meta Muse,
  and MiniMax M3 / M3.1 Flash on Fireworks, Together, Groq, and Cerebras
  (verified 2026-11-10; most older host entries have left serverless and are
  kept for historical usage)
- Hosted Qwen4 Max, Tencent Hy4 / Hy4 Flash, Inkling 2 Small / Mini, Step 5,
  Glimpse 1.0, DeepSeek V4.1 Flash 1017 Fast, Ultramarine 1 Flash and Rune on
  Together and Fireworks, and Groq GPT-OSS at its December rates ($0.33 /
  $0.71 for 120B, $0.17 / $0.36 for 20B and Safeguard 20B), verified
  2026-12-09
- OpenRouter Meta Muse Wonder / Spark 1.1-1.3 (incl. Contributor) / Spark
  Open / Glimmer 30B, GLM-5.4, Qwen4 35B-A3B, MiniMax M4, Amazon Ergo 1.0,
  Step 5, Nano Banana 3 and other late-November slugs (verified 2026-12-09)

Qwen additions use the International/Singapore endpoint rates, verified
2026-10-01 against [Model Studio pricing](https://www.alibabacloud.com/help/en/model-studio/model-pricing).
Omni Realtime bills text and audio output separately. Qwen3.8 27B defaults
to explicit caching ($0.05 read / $0.625 write per 1M); use `customPricing`
with a $0.10 cache-read rate for implicit caching. Qwen3.8 2.4T-A95B cache-hit
rates are console-only, so cached requests require `customPricing` for an exact
cost; the default falls back to the full input rate. See
[cache billing](https://www.alibabacloud.com/help/en/model-studio/context-cache).

### Meta (Model API)

Meta's first-party API at `https://api.meta.ai/v1` is OpenAI-compatible; there
is no dedicated AI SDK provider package, so use an OpenAI-compatible provider
with that base URL and pass the model ID unchanged. Every ID is versioned (no
`muse-ember` / `muse-spark` aliases). Use provider key `meta` with
`getModelPricing()`.

| Model ID | Input /1M | Cached /1M | Output /1M | Notes |
| --- | ---: | ---: | ---: | --- |
| `muse-wonder-1.0` | $4.00 | $0.20 | $20.00 | Preview |
| `muse-spark-1.3`, `-1.2`, `-1.1` | $1.25 | $0.15 | $4.25 | Standard mode |
| `muse-spark-1.3-contributor`, `-1.2-contributor` | $0.10 | $0.002 | $0.20 | Meta may train on content |
| `muse-ember-1.1` | $0.07 | $0.002 | $0.35 | Free until 2026-12-15; list price encoded |
| `muse-ember-1.0` | $0.10 | $0.004 | $0.50 | >200K input (cached included): $0.30 / $0.012 / $1.50 on the whole request |

Web search grounding adds $2.50 per 1,000 queries. `muse-image-1.0` is $0.01
per image and `muse-voice-transcribe-1.0` is $0.18 per hour of audio. SAM 3.1
(per image / video frame) is not priced. Verified 2026-12-09 against
[Meta Model API pricing](https://dev.meta.ai/docs/pricing-rate-limits).

### Perplexity

- Sonar, Sonar Small
- Sonar Pro
- Sonar Reasoning, Sonar Reasoning Pro
- Sonar Deep Research ($3/1M reasoning tokens; citation tokens not modeled)
- Embeddings v1 and contextual embeddings v2 (`pplx-embed-v2-context-9b` /
  `-0.6b`; image tokens via `imageInputTokens` in `calculateCost`)
- Decisions API `pplx-decider-v1.3` / `pplx-decider-flash-v1.3` (input only,
  $0.001 per grounding search)

Sonar Chat Completions support ended 2026-09-27. These are the legacy rates
for customers with continued Sonar access.

### Recent multimodal models (verified 2026-09-22)

- `gpt-live-1`: pass `usage: { sessionDurationSeconds: 90 }` to
  `calculateRealtimeCost` for $0.075 in `sessionCost` ($0.05/minute, prorated
  by seconds). Delegated backend model/tool usage is billed separately.
  [OpenAI pricing](https://developers.openai.com/api/docs/pricing).
- `grok-voice-3.0` / `grok-voice-latest` (and the deprecated 2.0 IDs): pass `inputAudioMinutes`,
  `outputAudioMinutes`, and `inputTextMessages` in realtime `usage`.
  Audio sent and received each costs $0.08/minute; billable text events cost
  $0.004 each. Exclude audio and function-call-output events from the message
  count. [xAI speech pricing](https://docs.x.ai/developers/models/speech-to-speech).
- `grok-imagine-image-2.0`: use `imageGenerations`, `imageInputs` (reference
  images), and `imageSize` such as `low-1K` or `medium-2K`. Default generation
  is low/1K; with `imageInputs > 0`, the default is medium/1K, matching auto
  quality for edits. Set `imageSize` for other served qualities/resolutions.
  [xAI image model](https://docs.x.ai/developers/models/grok-imagine-image-2.0).
- `grok-voice-transcribe-2.0` / `1.0`: `calculateTranscriptionCost` accepts
  `durationInSeconds` and `mode: "batch"` (default REST) or `"streaming"`.
  Prices are $0.10/hour and $0.20/hour respectively. [xAI pricing](https://docs.x.ai/developers/pricing).
- `gemini-3.5-transcribe` / `gemini-3.5-transcribe-live`: pass `audioTokens`
  and `textTokens` to `calculateTranscriptionCost`. Their advertised per-minute
  costs are estimates; actual token usage determines the bill.
- `gemini-omni-1.2-flash` / `-1.1-flash`: pass `videoOutputTokens` (included in
  `usage.outputTokens`) to `calculateCost` for mixed text/video output.
  `calculateVideoCost({ model, seconds })` estimates 720p video output only at
  5,792 tokens/second; calculate input and text separately in that mode.
  `genie-4` works the same way at 5,760 tokens/second (240 tokens per frame).
  [Google pricing](https://ai.google.dev/gemini-api/docs/pricing).

The September audit also checked the current OpenAI, Anthropic, Kimi, Qwen,
GLM, DeepSeek, Mistral, and Perplexity catalogs. Configurable agents such as
Antigravity are priced using their underlying model, not a fixed agent rate.

## Long Context Pricing

Some models have tiered pricing based on input token count:

| Model             | Threshold | Standard    | Long Context |
| ----------------- | --------- | ----------- | ------------ |
| GPT-6.2 Astra     | 272K      | $8/$40      | $16/$60      |
| GPT-6.2 Sol       | 272K      | $2/$10      | $4/$15       |
| GPT-6 Astra       | 272K      | $10/$50     | $20/$75      |
| GPT-6 Sol         | 272K      | $2/$10      | $4/$15       |
| GPT-6.1 Sol       | 272K      | $2/$10      | $4/$15       |
| GPT-6.1 Terra     | 272K      | $1/$5       | $2/$7.50     |
| GPT-6 Luna        | 272K      | $0.10/$0.50 | $0.20/$0.75  |
| Claude Sonnet 4.5 | 200K      | $3/$15      | $6/$22.50    |
| Claude Haiku 5.5  | 100K      | $0.10/$0.50 | $0.50/$2.50  |
| Gemini 3.1 Pro    | 200K      | $2/$12      | $4/$18       |
| Gemini 1.5 Pro    | 128K      | $1.25/$5    | $2.50/$10    |
| Grok 4 Fast       | 128K      | $0.20/$0.50 | $0.40/$1.00  |
| Grok 4.7          | ≥200K     | $2/$6       | $4/$12       |

The calculator automatically applies the correct pricing tier based on input token count.

## Custom Pricing

Override default pricing for any model:

```typescript
const cost = calculateCost({
  model: "gpt-4o",
  usage: result.usage,
  customPricing: {
    inputPer1MTokens: 2.0,
    outputPer1MTokens: 8.0,
    cacheReadPer1MTokens: 1.0,
    webSearchPer1kRequests: 15,
    googleMapsPer1kRequests: 10,
  },
});
```

## Time-of-Use Pricing

DeepSeek bills off-peak traffic at half price. Peak is 01:00-04:00 and
06:00-10:00 UTC, Monday to Friday; weekends and Chinese public holidays are
off-peak all day. `calculateCost` always uses the peak rate, so estimates
never come in under the invoice. To bill the rate in effect when the request
was sent, resolve it with `pricingAt` and pass it as `customPricing`:

```typescript
import { calculateCost, pricingAt } from "ai-sdk-cost-calculator";

const sentAt = new Date();
const result = await generateText({ model: deepseek("deepseek-flash"), prompt });

const cost = calculateCost({
  model: "deepseek-flash",
  usage: result.usage,
  customPricing: pricingAt("deepseek-flash", sentAt, {
    // Chinese public holidays (UTC dates) are off-peak in full. The library
    // ships no holiday calendar; without these dates a weekday holiday is
    // billed at the peak rate.
    excludedDates: ["2027-01-01"],
  }),
});
```

Outside the peak windows every per-1M-token rate (input, cached input,
output, reasoning) is halved; per-request fees are unchanged. The schedule is
attached to `deepseek-flash`, `deepseek-v4-pro` and the legacy
`deepseek-v4-flash` / `deepseek-v4-flash-vision-exp` routes, not to gateway
IDs such as `deepseek-v4.1-flash`. DeepSeek does not say whether billing uses
the request start or completion time.

Any `ModelPricing` can carry a `schedule` (`windowsUtc` with weekday/hour
windows and an `outside.multiplier`); `applyPricingSchedule(pricing, date)`
resolves a custom record the same way.

## TypeScript Types

```typescript
import type {
  // Core
  CostBreakdown,
  CalculateCostOptions,
  ModelPricing,
  ProviderPricing,
  Provider,
  // Single model tracker
  CostTracker,
  CreateCostTrackerOptions,
  StreamCostOptions,
  // Multi-model tracker
  MultiModelCostTracker,
  CreateMultiModelTrackerOptions,
  ModelCostSummary,
  AddUsageOptions,
  // AI SDK integration
  CostAwareAI,
  CreateCostAwareAIOptions,
  CostAwareOptions,
  ResultWithCost,
  FinishResultWithCost,
  // Auto-detection
  DetectOptions,
  DetectedRequests,
  ResultWithToolCalls,
} from "ai-sdk-cost-calculator";
```

## Pricing Sources

Pricing data is sourced from official provider documentation:

- [OpenAI API Pricing](https://developers.openai.com/api/docs/pricing)
- [Anthropic Claude Pricing](https://www.anthropic.com/pricing)
- [Google Gemini API Pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [xAI Grok API](https://docs.x.ai/docs/models)
- [DeepSeek API Pricing](https://api-docs.deepseek.com/quick_start/pricing)
- [Perplexity API Pricing](https://docs.perplexity.ai/getting-started/pricing)
- [Meta Model API Pricing](https://dev.meta.ai/docs/pricing-rate-limits)

**Note**: Prices may change. Please verify current pricing with official sources for production use.

## License

MIT
