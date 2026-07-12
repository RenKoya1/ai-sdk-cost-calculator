import type { ProviderPricing } from "../types";

// Source: https://docs.x.ai/developers/models, https://costgoat.com/pricing/grok-api (Jul 2026)
// Tool Pricing (per 1,000 calls):
// - Web Search: $5
// - X Search: $5
// - Code Execution: $5
// - Document Search: $5
// - Collections Search: $2.50
// - View Image/Video: Token-based only (no additional charge)
export const xaiPricing: ProviderPricing = {
  // Grok 4.5 — flagship since 2026-07-08. 500K context; xAI notes requests
  // above 200K total tokens bill at a higher rate, but has not published the
  // rates, so standard rates apply here until they do.
  "grok-4.5": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.5,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.5-latest": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.5,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // grok-build-latest aliases Grok 4.5 (xAI's recommended coding model)
  "grok-build-latest": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.5,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4.3 (200K context, same pricing in higher context)
  "grok-4.3": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.3-latest": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4.20 (200K context, same pricing in higher context)
  "grok-4.20-reasoning": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.20-0309-reasoning": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.20-non-reasoning": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.20-0309-non-reasoning": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.20-multi-agent-0309": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4.20-multi-agent": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.2,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok 4 - Flagship model (256K context, tools: $5/1k each)
  "grok-4": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-4-0709": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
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
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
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
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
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
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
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
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  // Grok Build 0.1 (256K context) — coding/agentic model.
  // grok-code-fast-1 / grok-code-fast now route here at this pricing.
  "grok-build-0.1": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.2,
  },
  "grok-code-fast-1": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.2,
  },
  "grok-code-fast": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.2,
  },
  // Grok 3 - Previous generation (131K context, tools: $5/1k each)
  "grok-3": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-latest": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-fast": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-fast-latest": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.75,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-mini": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.075,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-mini-latest": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.075,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-mini-fast": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.075,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
    collectionsSearchPer1kRequests: 2.5,
  },
  "grok-3-mini-fast-latest": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.075,
    webSearchPer1kRequests: 5,
    xSearchPer1kRequests: 5,
    codeExecutionPer1kRequests: 5,
    documentSearchPer1kRequests: 5,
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
  // Grok Imagine — per docs.x.ai/developers/models
  // Billed per image; aspectRatio does not change price.
  "grok-imagine-image": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.02,
  },
  "grok-imagine-image-quality": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.05,
  },
  "grok-imagine-image-pro": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.07,
  },
  // Grok Voice — realtime speech-to-speech (AI SDK experimental_realtime).
  // PRICING UNCONFIRMED: xAI has not published grok-voice audio rates. Values
  // below are placeholders; text rates mirror grok-4-fast, audio rates are rough
  // estimates. TODO: replace with official numbers once documented.
  "grok-voice": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0.5,
    audioInputPer1MTokens: 3,
    audioOutputPer1MTokens: 12,
  },
  "grok-voice-latest": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0.5,
    audioInputPer1MTokens: 3,
    audioOutputPer1MTokens: 12,
  },
  // Grok Beta (legacy)
  "grok-beta": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 15,
  },
  // TODO: grok-imagine-video ($0.05/sec) and grok-imagine-video-1.5 ($0.08/sec)
  // need a videoGenerationPerSecond pricing type before they can be added.
};
