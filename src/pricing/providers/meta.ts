import type { ProviderPricing } from "../types";

// Source: https://dev.meta.ai/docs/pricing-rate-limits , https://dev.meta.ai/docs/models
// (verified 2026-12-09). Meta Model API, base URL https://api.meta.ai/v1
// (OpenAI- and Anthropic-compatible). There is no official AI SDK provider
// package; use an OpenAI-compatible provider with that base URL.
// Every model ID is versioned: the API documents no unversioned aliases, so
// none are registered here. No separate reasoning-token rate is published
// (reasoning bills as output), and no cache-write charge is listed.
// Web search grounding: $2.50 per 1,000 queries for Wonder, Spark and Ember.
// Not priced: sam-3.1 ($2.50/1k images, $0.20/1k video frames; no matching
// field). Muse Spark Open and Muse Glimmer are self-hosted only; see the
// Together / Fireworks / OpenRouter tables for hosted rates.
export const metaPricing: ProviderPricing = {
  // Muse Wonder (preview). Standard mode only; one rate across 1M context.
  "muse-wonder-1.0": {
    inputPer1MTokens: 4,
    outputPer1MTokens: 20,
    cacheReadPer1MTokens: 0.2,
    webSearchPer1kRequests: 2.5,
  },
  // Muse Spark, Standard mode. 1.3 is the recommended version; 1.2 and 1.1
  // bill the same rates. One rate across 1M context.
  "muse-spark-1.3": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 4.25,
    cacheReadPer1MTokens: 0.15,
    webSearchPer1kRequests: 2.5,
  },
  "muse-spark-1.2": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 4.25,
    cacheReadPer1MTokens: 0.15,
    webSearchPer1kRequests: 2.5,
  },
  "muse-spark-1.1": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 4.25,
    cacheReadPer1MTokens: 0.15,
    webSearchPer1kRequests: 2.5,
  },
  // Muse Spark, Contributor mode (Meta may train on prompts and outputs).
  // Offered for 1.3 and 1.2 only.
  "muse-spark-1.3-contributor": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.2,
    cacheReadPer1MTokens: 0.002,
    webSearchPer1kRequests: 2.5,
  },
  "muse-spark-1.2-contributor": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.2,
    cacheReadPer1MTokens: 0.002,
    webSearchPer1kRequests: 2.5,
  },
  // Muse Ember 1.1 (released 2026-12-08). Free on the Model API until
  // 2026-12-15 23:59 PT; these are the list prices that apply afterwards,
  // so pass customPricing with zero rates to cost free-period requests.
  // One rate across the full context: the 1.0 >200K tier is gone.
  "muse-ember-1.1": {
    inputPer1MTokens: 0.07,
    outputPer1MTokens: 0.35,
    cacheReadPer1MTokens: 0.002,
    webSearchPer1kRequests: 2.5,
  },
  // Muse Ember 1.0 (released 2026-11-09). The tier is set by the request's
  // input tokens, cached tokens included; above 200K the whole request bills
  // at the higher rates.
  "muse-ember-1.0": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.004,
    longContextThreshold: 200000,
    longContextInputPer1MTokens: 0.3,
    longContextOutputPer1MTokens: 1.5,
    longContextCacheReadPer1MTokens: 0.012,
    webSearchPer1kRequests: 2.5,
  },
  // Muse Image: flat $0.01 per returned image, whatever the size, prompt,
  // reasoning strength or tools (its built-in search is included).
  "muse-image-1.0": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.01,
    imageEditingPerImage: 0.01,
  },
  // Muse Voice Transcribe: $0.18 per hour of audio, streaming or not. Meta
  // bills whole seconds (rounded down); pass a floored duration to match.
  "muse-voice-transcribe-1.0": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.003,
    transcriptionStreamingPerMinute: 0.003,
  },
};
