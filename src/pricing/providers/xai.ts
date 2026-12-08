import type { ProviderPricing } from "../types";

// Source: https://docs.x.ai/developers/models, https://docs.x.ai/developers/pricing (2026-11-10)
// Tool Pricing (per 1,000 calls):
// - Web Search: $5
// - X Search: $5/1k fetched posts, $10/1k fetched profiles since 2026-09-21.
//   Older model entries retain the legacy per-call estimate when counts are absent.
// - Code Execution: $5
// - File Attachments (`attachment_search`): $5 (cut from $10 in late Sep 2026)
// - Collections Search (`collections_search` / `file_search`): $2.50
// - View Image/Video: Token-based only (no additional charge)
// `documentSearchPer1kRequests` follows the `file_search` rate because the
// calculator classifies that Vercel AI SDK tool as document search.
// Speech-to-speech: https://docs.x.ai/developers/models/speech-to-speech
// Charge audio sent + received separately, and billable text events (not tokens).
const grokVoicePricing = {
  inputPer1MTokens: 0,
  outputPer1MTokens: 0,
  audioInputPerMinute: 0.08,
  audioOutputPerMinute: 0.08,
  textInputPerMessage: 0.004,
  webSearchPer1kRequests: 5,
  xSearchPer1kPosts: 5,
  xSearchPer1kUserProfiles: 10,
  documentSearchPer1kRequests: 2.5,
  collectionsSearchPer1kRequests: 2.5,
};

export const xaiPricing: ProviderPricing = {
  // Verified 2026-09-22: https://docs.x.ai/developers/pricing
  // Grok 4.7 Fast is Cursor/Grok Build only, with no public API model ID.
  "grok-4.7": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.5,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 12,
    longContextCacheReadPer1MTokens: 1,
    webSearchPer1kRequests: 5,
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4.6 — flagship since 2026-08 (500K context). Cache read $0.50, higher
  // than Grok 4.5's $0.30; >=200K-token requests bill 2x input / 2x output.
  // Source: docs.x.ai/developers/grok-4-6, docs.x.ai/developers/pricing (2026-08-13).
  // No fast variant or -latest alias on the models page as of 2026-08-13.
  "grok-4.6": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.5,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 12,
    longContextCacheReadPer1MTokens: 1,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4.5 — flagship since 2026-07-08. Cache read cut to $0.30 (was $0.50);
  // >200K-token requests bill 2x input / 2x output (published 2026-08).
  "grok-4.5": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.3,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 12,
    longContextCacheReadPer1MTokens: 0.6,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.5-latest": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.3,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 12,
    longContextCacheReadPer1MTokens: 0.6,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // grok-build-latest aliases Grok 4.5 (xAI's recommended coding model)
  "grok-build-latest": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.3,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 12,
    longContextCacheReadPer1MTokens: 0.6,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4.3 (1M context; >200K premium published 2026-08)
  "grok-4.3": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 5,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.3-latest": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 5,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4.20 (1M context; >200K premium published 2026-08)
  "grok-4.20-reasoning": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 5,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.20-0309-reasoning": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 5,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.20-non-reasoning": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 5,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.20-0309-non-reasoning": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 5,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.20-multi-agent-0309": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 5,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.20-multi-agent": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 5,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4 - Flagship model (256K context, tools: $5/1k each)
  "grok-4": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4-0709": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4 Fast - Reasoning mode (2M context, tools: $5/1k each)
  "grok-4-fast-reasoning": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.05,
    longContextThreshold: 128000,
    longContextInputPer1MTokens: 0.4,
    longContextOutputPer1MTokens: 1.0,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4 Fast - Non-reasoning mode (2M context, tools: $5/1k each)
  "grok-4-fast-non-reasoning": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.05,
    longContextThreshold: 128000,
    longContextInputPer1MTokens: 0.4,
    longContextOutputPer1MTokens: 1.0,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4.1 Fast - Reasoning mode (2M context, tools: $5/1k each)
  "grok-4-1-fast-reasoning": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.05,
    longContextThreshold: 128000,
    longContextInputPer1MTokens: 0.4,
    longContextOutputPer1MTokens: 1.0,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4.1 Fast - Non-reasoning mode (2M context, tools: $5/1k each)
  "grok-4-1-fast-non-reasoning": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.05,
    longContextThreshold: 128000,
    longContextInputPer1MTokens: 0.4,
    longContextOutputPer1MTokens: 1.0,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok Build 0.1 (256K context) — coding/agentic model. Reached end of life
  // on 2026-11-19 and is no longer served; kept for historical usage, along
  // with grok-code-fast-1 / grok-code-fast, which routed here. xAI has not
  // said whether those aliases now error or route elsewhere.
  "grok-build-0.1": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2,
    longContextOutputPer1MTokens: 4,
    longContextCacheReadPer1MTokens: 0.4,
  },
  "grok-code-fast-1": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2,
    longContextOutputPer1MTokens: 4,
    longContextCacheReadPer1MTokens: 0.4,
  },
  "grok-code-fast": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.2,
    longContextThreshold: 200000,
    longContextThresholdInclusive: true,
    longContextInputPer1MTokens: 2,
    longContextOutputPer1MTokens: 4,
    longContextCacheReadPer1MTokens: 0.4,
  },
  // Grok 3 - Previous generation (131K context, tools: $5/1k each)
  "grok-3": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-latest": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-fast": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-fast-latest": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-mini": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.075,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-mini-latest": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.075,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-mini-fast": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.075,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-mini-fast-latest": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.075,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5, // Legacy estimate; fetched counts take precedence.
    xSearchPer1kPosts: 5,
    xSearchPer1kUserProfiles: 10,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 2.5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 2 - Legacy models (32K context)
  "grok-2": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.5,
  },
  "grok-2-latest": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.5,
  },
  "grok-2-1212": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.5,
  },
  "grok-2-vision": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.5,
  },
  "grok-2-vision-latest": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.5,
  },
  "grok-2-vision-1212": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.5,
  },
  // Grok 2 Image - Image generation (pricing TBD)
  "grok-2-image": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.04, // Estimated based on market rates
  },
  // Verified 2026-09-22: https://docs.x.ai/developers/pricing
  // Auto quality uses low for generation, medium for edits. imageInputs counts
  // references; override served quality via imageSize (e.g. medium-2K).
  "grok-imagine-image-2.0": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageInputPerImage: 0.01,
    imageGenerationPerImage: 0.04,
    imageEditingPerImage: 0.06,
    imageGenerationPricing: {
      "1K": 0.04, "1.5K": 0.05, "2K": 0.06,
      "low-1K": 0.04, "low-1.5K": 0.05, "low-2K": 0.06,
      "medium-1K": 0.06, "medium-1.5K": 0.07, "medium-2K": 0.08,
    },
  },
  // Grok Imagine — per docs.x.ai/developers/models
  // Billed per image; aspectRatio does not change price.
  "grok-imagine-image": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.02,
    imageInputPerImage: 0.002,
  },
  // grok-imagine-image-quality and -pro retired 2026-11-02; requests are now
  // served by grok-imagine-image-2.0 at quality low ($0.04 1K, $0.06 2K, plus
  // $0.01 per input image on edits), per the xAI release notes and the
  // imagine-image-quality-nov-2 migration guide (verified 2026-12-09). The
  // guide omits 1.5K, so 2.0's low-1.5K rate is used.
  "grok-imagine-image-quality": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.04,
    imageInputPerImage: 0.01,
    imageGenerationPricing: { "1K": 0.04, "1.5K": 0.05, "2K": 0.06 },
  },
  "grok-imagine-image-pro": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.04,
    imageInputPerImage: 0.01,
    imageGenerationPricing: { "1K": 0.04, "1.5K": 0.05, "2K": 0.06 },
  },
  // REST $0.10/hour; WebSocket streaming $0.20/hour for both STT versions.
  "grok-voice-transcribe-2.0": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.1 / 60,
    transcriptionStreamingPerMinute: 0.2 / 60,
  },
  "grok-voice-transcribe-1.0": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.1 / 60,
    transcriptionStreamingPerMinute: 0.2 / 60,
  },
  // grok-voice-latest routes to 3.0 since 2026-10-14, at the same price as the
  // now-deprecated 2.0. Keep the legacy library ID.
  "grok-voice-3.0": { ...grokVoicePricing },
  "grok-voice-2.0": { ...grokVoicePricing },
  "grok-voice-think-fast-2.0": { ...grokVoicePricing },
  "grok-voice-latest": { ...grokVoicePricing },
  "grok-voice": { ...grokVoicePricing },
  // Text to speech, billed per input character.
  "grok-tts": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    speechPer1MCharacters: 15,
  },
  // Grok Beta (legacy)
  "grok-beta": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 15,
  },
  // Grok Imagine video — official 480p per-second rates. Higher resolutions
  // cost more (720p: $0.07 / $0.14 / $0.03, 1080p: $0.25 / $0.14 on 1.5 /
  // 1.5 Lite) and are not modeled; pass customPricing for those.
  "grok-imagine-video": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.05,
  },
  "grok-imagine-video-1.5": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.08,
  },
  "grok-imagine-video-1.5-lite": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.02,
  },
};
