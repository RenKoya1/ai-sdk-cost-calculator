import type { ProviderPricing } from "../types";

// Source: https://aistudio.google.com/docs/pricing (2026-12-09)
// Grounding with Google Search:
//   - Gemini 3 family: 5,000 queries/month free (shared across Gemini 3), then $14/1k
//   - Gemini 2.5 family: 1,500 RPD free, then $35/1k
//   - Input tokens provided by grounding are NOT charged
// Grounding with Google Maps:
//   - Gemini 3 family: 5,000/month free (shared), then $14/1k
//   - Gemini 2.5 family: 1,500-10,000 RPD free, then $25/1k
// Audio rates and cache storage rates: caller must supply audioInputTokens /
// audioOutputTokens / cacheStorageTokenHours to engage these line items.
export const googlePricing: ProviderPricing = {
  // Verified 2026-09-22: https://ai.google.dev/gemini-api/docs/pricing
  // Transcription is billed on actual audio input and text output tokens.
  "gemini-3.5-transcribe": {
    inputPer1MTokens: 2,
    audioInputPer1MTokens: 2,
    outputPer1MTokens: 12,
  },
  "gemini-3.5-transcribe-live": {
    inputPer1MTokens: 3.5,
    audioInputPer1MTokens: 3.5,
    outputPer1MTokens: 21,
  },
  // Since 2026-12-03 requests route to gemini-omni-1.2-flash and bill at its
  // rates (pricing page, verified 2026-12-09); was $17.50/1M video output.
  "gemini-omni-1.1-flash": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 9,
    reasoningPer1MTokens: 9,
    videoOutputPer1MTokens: 12,
    videoGenerationPerSecond: 5792 * 12 / 1_000_000,
  },
  // Gemini Omni 1.2 Flash - GA 2026-11-05. Verified 2026-11-10:
  // https://ai.google.dev/gemini-api/docs/pricing , changelog. Video output
  // dropped 30% vs 1.1 ($17.50 -> $12.00/1M). Per-second rate keeps the 5,792
  // tokens/second convention used for 1.1 (~$0.07/s at 720p). No audio-input,
  // cache or batch rates are listed. gemini-omni-1.1-flash has routed here
  // (billed at 1.2 rates) since 2026-12-03.
  "gemini-omni-1.2-flash": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 9,
    reasoningPer1MTokens: 9,
    videoOutputPer1MTokens: 12,
    videoGenerationPerSecond: 5792 * 12 / 1_000_000,
  },
  // Genie 4 (GA 2026-11-19, Interactions API v1beta only; verified
  // 2026-12-09). Paid only; no caching, Batch, Flex or Priority. Input
  // (text or reference image) $1.50/1M; text output $9/1M; video output
  // $17.50/1M with 48 kHz stereo audio included, at 240 tokens/frame
  // (5,760 tokens/second at 24 fps, ~$0.1008/s). Billing runs until
  // complete() is called. No separate thinking rate is published.
  "genie-4": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 9,
    videoOutputPer1MTokens: 17.5,
    videoGenerationPerSecond: 5760 * 17.5 / 1_000_000,
  },
  // Gemini 4 Argon - flagship reasoning model (GA 2026-10-13), paid tier only.
  // One rate across the full 1M window. Intro pricing ($2 / $10 / $0.10)
  // ended 2026-11-30; every rate doubled on 2026-12-01 (verified 2026-12-09).
  // Batch/Flex are half and Priority is $7.20 / $36 / $0.36; neither tier is
  // modeled. Deprecated 2026-12-01: from 2026-12-15 requests route to
  // gemini-4-carbon at Carbon's identical rates. Implicit caching only, so
  // there is no storage rate. Grounding: $14/1k Search and Maps (5k
  // free/month shared).
  "gemini-4-argon": {
    inputPer1MTokens: 4,
    outputPer1MTokens: 20,
    cacheReadPer1MTokens: 0.2,
    reasoningPer1MTokens: 20,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 4 Carbon - GA 2026-11-10, paid tier only. Verified 2026-12-09:
  // https://aistudio.google.com/docs/pricing , changelog. Same schedule as
  // Argon: intro pricing ($2 / $10 / $0.10) ended 2026-11-30 and every rate
  // doubled on 2026-12-01. Batch/Flex are half and Priority is $7.20 / $36 /
  // $0.36 (not modeled). Implicit caching only, so there is no storage rate.
  "gemini-4-carbon": {
    inputPer1MTokens: 4,
    outputPer1MTokens: 20,
    cacheReadPer1MTokens: 0.2,
    reasoningPer1MTokens: 20,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 4 Hydrogen - GA 2026-11-12, paid tier only. Verified 2026-11-13.
  // No scheduled price change. Implicit caching only (no storage rate).
  // Grounding: $14/1k Search and Maps (5k free/month shared across Gemini 3+).
  "gemini-4-hydrogen": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 7.5,
    cacheReadPer1MTokens: 0.075,
    reasoningPer1MTokens: 7.5,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 4 Neon - GA 2026-11-18, paid tier only. Verified 2026-11-19:
  // https://aistudio.google.com/docs/pricing , changelog. One rate across the
  // full 1M window; no scheduled price change. Implicit caching only (no
  // storage rate). Batch/Flex are half ($1.50 / $7.50 / $0.075) and Priority
  // is $5.40 / $27 / $0.27; neither tier is modeled.
  // Grounding: $14/1k Search and Maps (5k free/month shared across Gemini 3+).
  "gemini-4-neon": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.15,
    reasoningPer1MTokens: 15,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini Decision 1 (Decisions API, released 2026-11-11). Shared input is
  // billed once per request at $0.10/1M for every modality (text, image,
  // video, audio, PDF); questions add input tokens and there are zero output
  // tokens. No caching or Batch API.
  "gemini-decision-1": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0,
  },
  // Gemini 3.8 Flash - newest Flash flagship (long-horizon SWE + autonomous agents)
  // Intro pricing through 2026-12-31; rates double on 2027-01-01:
  //   input $0.75 -> $1.50, output (incl. thinking) $3.75 -> $7.50,
  //   cache read $0.075 -> $0.15, cache storage $0.50 -> $1.00 /1M/hour
  // Grounding: $14/1k Search and Maps (5k free/month shared across Gemini 3.x)
  "gemini-3.8-flash": {
    inputPer1MTokens: 0.75,
    outputPer1MTokens: 3.75,
    cacheReadPer1MTokens: 0.075,
    cacheStoragePer1MTokensPerHour: 0.5,
    reasoningPer1MTokens: 3.75,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 3.7 Flash - previous Flash flagship (agentic + multimodal reasoning)
  // Same intro schedule as 3.8 Flash: $0.75/$3.75 through 2026-12-31, doubles 2027-01-01
  // Deprecated 2026-10-08 in favor of gemini-3.8-flash; no longer on the
  // pricing page (2026-11-13), so these are the last listed rates.
  "gemini-3.7-flash": {
    inputPer1MTokens: 0.75,
    outputPer1MTokens: 3.75,
    cacheReadPer1MTokens: 0.075,
    cacheStoragePer1MTokensPerHour: 0.5,
    reasoningPer1MTokens: 3.75,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 3.6 Flash - older Flash flagship
  // Same intro schedule as 3.8 Flash: $0.75/$3.75 through 2026-12-31, doubles 2027-01-01
  // Grounding: $14/1k Search and Maps (5k free/month shared across Gemini 3)
  "gemini-3.6-flash": {
    inputPer1MTokens: 0.75,
    outputPer1MTokens: 3.75,
    cacheReadPer1MTokens: 0.075,
    cacheStoragePer1MTokensPerHour: 0.5,
    reasoningPer1MTokens: 3.75,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 3.1 Pro Preview - with long context pricing
  // Grounding: Gemini 3 family shares 5,000 free/month, then $14/1k for both Search and Maps
  // Output price includes thinking tokens. Cache storage: $4.50/1M tokens/hour
  "gemini-3.1-pro-preview": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 12,
    cacheReadPer1MTokens: 0.2,
    cacheStoragePer1MTokensPerHour: 4.5,
    reasoningPer1MTokens: 12,
    longContextThreshold: 200000,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 18,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  "gemini-3.1-pro-preview-customtools": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 12,
    cacheReadPer1MTokens: 0.2,
    cacheStoragePer1MTokensPerHour: 4.5,
    reasoningPer1MTokens: 12,
    longContextThreshold: 200000,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 18,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 3 Pro Preview - with long context pricing
  // Grounding: $14/1k Search and Maps (5k free/month shared across Gemini 3)
  // Output price includes thinking tokens
  "gemini-3-pro-preview": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 12,
    cacheReadPer1MTokens: 0.2,
    reasoningPer1MTokens: 12,
    longContextThreshold: 200000,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 18,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  "gemini-3-pro": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 12,
    cacheReadPer1MTokens: 0.2,
    reasoningPer1MTokens: 12,
    longContextThreshold: 200000,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 18,
    longContextCacheReadPer1MTokens: 0.4,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 3 Pro Image (stable "Nano Banana Pro", GA 2026-05-28)
  // Same pricing as the preview; preview ID shut down 2026-06-25
  "gemini-3-pro-image": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 12,
    reasoningPer1MTokens: 12,
    imageOutputPer1MTokens: 120,
    imageOutputTokensBySize: {
      "1K": 1120,
      "2K": 1120,
      "4K": 2000,
    },
    imageGenerationPricing: {
      "1K": 0.134,
      "2K": 0.134,
      "4K": 0.24,
    },
    imageGenerationPerImage: 0.134,
    imageOutputDefaultSize: "1K",
    webSearchPer1kRequests: 14,
  },
  // Gemini 3 Pro Image Preview - Native image generation
  // Image output: $120/1M tokens. 1K/2K = 1120 tokens ($0.134), 4K = 2000 tokens ($0.24)
  "gemini-3-pro-image-preview": {
    inputPer1MTokens: 2, // Text input follows 3 Pro pricing
    outputPer1MTokens: 12, // Text/thinking output (same as 3 Pro)
    reasoningPer1MTokens: 12,
    imageOutputPer1MTokens: 120,
    imageOutputTokensBySize: {
      "1K": 1120,
      "2K": 1120,
      "4K": 2000,
    },
    imageGenerationPricing: {
      // Exact per-image prices from Google
      "1K": 0.134,
      "2K": 0.134,
      "4K": 0.24,
    },
    imageGenerationPerImage: 0.134, // Default 1K
    imageOutputDefaultSize: "1K",
    webSearchPer1kRequests: 14, // Web and Image Search; Maps not supported on this model
  },
  // Gemini 3 Flash Preview
  // Input: $0.50/1M (text/image/video), $1.00/1M (audio)
  // Output: $3.00/1M (incl. thinking)
  // Cache: $0.05/1M (text/image/video), $0.10/1M (audio), $1.00/1M/hour storage
  // Grounding: $14/1k Search and Maps (5k free/month shared across Gemini 3)
  "gemini-3-flash-preview": {
    inputPer1MTokens: 0.5,
    audioInputPer1MTokens: 1,
    outputPer1MTokens: 3,
    cacheReadPer1MTokens: 0.05,
    cacheStoragePer1MTokensPerHour: 1,
    reasoningPer1MTokens: 3,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  "gemini-3-flash": {
    inputPer1MTokens: 0.5,
    audioInputPer1MTokens: 1,
    outputPer1MTokens: 3,
    cacheReadPer1MTokens: 0.05,
    cacheStoragePer1MTokensPerHour: 1,
    reasoningPer1MTokens: 3,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 3.5 Flash
  // Input: $1.50/1M, Output (incl. thinking): $9.00/1M
  // Cache read: $0.15/1M, Cache storage: $1.00/1M/hour
  // Grounding: $14/1k Search and Maps (5k free/month shared across Gemini 3)
  "gemini-3.5-flash": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 9,
    cacheReadPer1MTokens: 0.15,
    cacheStoragePer1MTokensPerHour: 1,
    reasoningPer1MTokens: 9,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 3.5 Flash-Lite - cost-efficient GA model
  // Input: $0.30/1M (text/image/video/audio — single rate), Output (incl. thinking): $2.50/1M
  // Cache read: $0.03/1M, Cache storage: $1.00/1M/hour
  // Grounding: $14/1k Search and Maps (5k free/month shared across Gemini 3)
  "gemini-3.5-flash-lite": {
    inputPer1MTokens: 0.3,
    audioInputPer1MTokens: 0.3,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.03,
    cacheStoragePer1MTokensPerHour: 1,
    reasoningPer1MTokens: 2.5,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini Omni Flash Preview - video generation/editing model
  // Input: $1.50/1M (text/image/video/audio). Text output: $9/1M (incl. thinking)
  // Video output: $17.50/1M tokens at 5,792 tokens per second of 720p video
  // $0.10136 per second at 720p; actual token usage can be billed in calculateCost.
  "gemini-omni-flash-preview": {
    inputPer1MTokens: 1.5,
    audioInputPer1MTokens: 1.5,
    outputPer1MTokens: 9,
    reasoningPer1MTokens: 9,
    videoOutputPer1MTokens: 17.5,
    videoGenerationPerSecond: 5792 * 17.5 / 1_000_000,
  },
  // Gemini 3.1 Flash Image Preview - Native image generation (grounding: $14/1k, no Maps)
  // Input: $0.50/1M tokens (text/image), Text+thinking output: $3/1M, Image output: $60/1M
  // Image output: $0.045 per 0.5K, $0.067 per 1K, $0.101 per 2K, $0.151 per 4K
  "gemini-3.1-flash-image-preview": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 3, // Text/thinking output
    reasoningPer1MTokens: 3,
    imageOutputPer1MTokens: 60,
    imageOutputTokensBySize: {
      "512px": 747,
      "1K": 1120,
      "2K": 1680,
      "4K": 2520,
    },
    imageGenerationPricing: {
      // Exact per-image prices from Google
      "512px": 0.045,
      "1K": 0.067,
      "2K": 0.101,
      "4K": 0.151,
    },
    imageGenerationPerImage: 0.067, // Default 1K
    imageOutputDefaultSize: "1K",
    webSearchPer1kRequests: 14,
  },
  // Nano Banana 3 (GA 2026-12-08, paid tier only; verified 2026-12-09). No
  // caching. Adds an 8K tier (11,340 tokens). Layered SVG output bills at the
  // same rates. Batch is half ($0.75 / $3.75 / $15 image) and is not modeled.
  // Grounding covers Web and Image Search.
  "gemini-nano-banana-3": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 7.5, // Text and thinking output
    reasoningPer1MTokens: 7.5,
    imageOutputPer1MTokens: 30,
    imageOutputTokensBySize: {
      "1K": 1120,
      "2K": 1680,
      "4K": 3780,
      "8K": 11340,
    },
    imageGenerationPricing: {
      "1K": 0.0336,
      "2K": 0.0504,
      "4K": 0.113,
      "8K": 0.3402,
    },
    imageGenerationPerImage: 0.0336, // Default 1K
    imageOutputDefaultSize: "1K",
    webSearchPer1kRequests: 14,
  },
  // Nano Banana 2.1 (GA 2026-10-06; replaces 3.1 Flash Image). No caching
  // and no 512px tier. Grounding covers Web and Image Search.
  "gemini-nano-banana-2.1": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 7.5, // Text and thinking output
    reasoningPer1MTokens: 7.5,
    imageOutputPer1MTokens: 30,
    imageOutputTokensBySize: {
      "1K": 1120,
      "2K": 1680,
      "4K": 3780,
    },
    imageGenerationPricing: {
      // Exact per-image prices from Google
      "1K": 0.0336,
      "2K": 0.0504,
      "4K": 0.113,
    },
    imageGenerationPerImage: 0.0336, // Default 1K
    imageOutputDefaultSize: "1K",
    webSearchPer1kRequests: 14,
  },
  // Deprecated 2026-10-06 in favor of Nano Banana 2.1; no shutdown date yet.
  "gemini-3.1-flash-image": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 3, // Text and thinking output
    reasoningPer1MTokens: 3,
    imageOutputPer1MTokens: 60,
    imageOutputTokensBySize: {
      "512px": 747,
      "1K": 1120,
      "2K": 1680,
      "4K": 2520,
    },
    imageGenerationPricing: {
      // Exact per-image prices from Google
      "512px": 0.045,
      "1K": 0.067,
      "2K": 0.101,
      "4K": 0.151,
    },
    imageGenerationPerImage: 0.067, // Default 1K
    imageOutputDefaultSize: "1K",
    webSearchPer1kRequests: 14,
  },
  // Gemini 3.1 Flash Lite Preview - Lightweight model
  // Input: $0.25/1M (text/image/video), $0.50/1M (audio)
  // Output: $1.50/1M (including thinking), Cache: $0.025/1M read, $1.00/1M/hour storage
  // Grounding: $14/1k Search and Maps (5k free/month shared across Gemini 3)
  "gemini-3.1-flash-lite-preview": {
    inputPer1MTokens: 0.25,
    audioInputPer1MTokens: 0.5,
    outputPer1MTokens: 1.5,
    cacheReadPer1MTokens: 0.025,
    cacheStoragePer1MTokensPerHour: 1,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  "gemini-3.1-flash-lite": {
    inputPer1MTokens: 0.25,
    audioInputPer1MTokens: 0.5,
    outputPer1MTokens: 1.5,
    cacheReadPer1MTokens: 0.025,
    cacheStoragePer1MTokensPerHour: 1,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 14,
  },
  // Gemini 3.1 Flash Lite Image ("Nano Banana Lite", GA 2026-06-30)
  // Input: $0.25/1M, Text output: $1.50/1M, Image output: $30/1M tokens
  // Image: $0.0336 per 1K-resolution image (1120 tokens)
  "gemini-3.1-flash-lite-image": {
    inputPer1MTokens: 0.25,
    outputPer1MTokens: 1.5,
    imageOutputPer1MTokens: 30,
    imageOutputTokensBySize: {
      "1K": 1120,
    },
    imageGenerationPricing: {
      "1K": 0.0336,
    },
    imageGenerationPerImage: 0.0336,
    imageOutputDefaultSize: "1K",
  },
  // Gemini 2.5 Pro - deprecated 2026-11-02. Since 2026-12-01 Developer API
  // requests route to gemini-3.8-flash and bill at its token rates
  // (deprecations page, verified 2026-12-09): the old >200K tier and $4.50
  // storage no longer apply. 3.8 Flash intro rates last through 2026-12-31
  // and double on 2027-01-01. Google has not said how grounding bills after
  // the reroute, so the 2.5 per-prompt $35/1k Search and $25/1k Maps fees are
  // kept. Vertex AI still serves the real 2.5 Pro; use customPricing there.
  "gemini-2.5-pro": {
    inputPer1MTokens: 0.75,
    outputPer1MTokens: 3.75,
    cacheReadPer1MTokens: 0.075,
    cacheStoragePer1MTokensPerHour: 0.5,
    reasoningPer1MTokens: 3.75,
    webSearchPer1kRequests: 35,
    googleMapsPer1kRequests: 25,
  },
  "gemini-2.5-pro-preview": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.125,
    cacheStoragePer1MTokensPerHour: 4.5,
    reasoningPer1MTokens: 10,
    longContextThreshold: 200000,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 15,
    longContextCacheReadPer1MTokens: 0.25,
    longContextReasoningPer1MTokens: 15,
    webSearchPer1kRequests: 35,
    googleMapsPer1kRequests: 25,
  },
  // Gemini 2.5 Flash - deprecated 2026-11-02. Since 2026-12-01 Developer API
  // requests route to gemini-3.5-flash-lite and bill at its token rates
  // (deprecations page, verified 2026-12-09): audio input drops from $1 to
  // the single $0.30 rate. Google has not said how grounding bills after the
  // reroute, so the 2.5 per-prompt $35/1k Search and $25/1k Maps fees are
  // kept. Vertex AI still serves the real 2.5 Flash; use customPricing there.
  "gemini-2.5-flash": {
    inputPer1MTokens: 0.3,
    audioInputPer1MTokens: 0.3,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.03,
    cacheStoragePer1MTokensPerHour: 1,
    reasoningPer1MTokens: 2.5,
    webSearchPer1kRequests: 35,
    googleMapsPer1kRequests: 25,
  },
  "gemini-2.5-flash-preview": {
    inputPer1MTokens: 0.3,
    audioInputPer1MTokens: 1,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.03,
    cacheStoragePer1MTokensPerHour: 1,
    reasoningPer1MTokens: 2.5,
    webSearchPer1kRequests: 35,
    googleMapsPer1kRequests: 25,
  },
  // Gemini 2.5 Flash-Lite (grounding: $35/1k, maps: $25/1k)
  // Audio input: $0.30/1M, Cache audio: $0.03/1M, Storage: $1/1M/hour
  "gemini-2.5-flash-lite": {
    inputPer1MTokens: 0.1,
    audioInputPer1MTokens: 0.3,
    outputPer1MTokens: 0.4,
    cacheReadPer1MTokens: 0.01,
    cacheStoragePer1MTokensPerHour: 1,
    reasoningPer1MTokens: 0.4,
    webSearchPer1kRequests: 35,
    googleMapsPer1kRequests: 25,
  },
  "gemini-2.5-flash-lite-preview-09-2025": {
    inputPer1MTokens: 0.1,
    audioInputPer1MTokens: 0.3,
    outputPer1MTokens: 0.4,
    cacheReadPer1MTokens: 0.01,
    cacheStoragePer1MTokensPerHour: 1,
    reasoningPer1MTokens: 0.4,
    webSearchPer1kRequests: 35,
  },
  // Gemini 2.0 Flash (grounding: $14/1k, maps: $7/1k)
  // Output price includes thinking tokens
  "gemini-2.0-flash": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.4,
    cacheReadPer1MTokens: 0.025,
    reasoningPer1MTokens: 0.4,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 7,
  },
  // Gemini 2.0 Flash-Lite
  // Output price includes thinking tokens
  "gemini-2.0-flash-lite": {
    inputPer1MTokens: 0.075,
    outputPer1MTokens: 0.3,
    reasoningPer1MTokens: 0.3,
  },
  "gemini-2.0-flash-exp": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    reasoningPer1MTokens: 0,
  },
  // Gemini 1.5 Pro - with long context pricing (grounding: $35/1k, maps: $7/1k)
  // Output price includes thinking tokens
  "gemini-1.5-pro": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 5,
    cacheReadPer1MTokens: 0.125,
    reasoningPer1MTokens: 5,
    longContextThreshold: 128000,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 10,
    longContextReasoningPer1MTokens: 10,
    webSearchPer1kRequests: 35,
    googleMapsPer1kRequests: 7,
  },
  "gemini-1.5-pro-latest": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 5,
    cacheReadPer1MTokens: 0.125,
    reasoningPer1MTokens: 5,
    longContextThreshold: 128000,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 10,
    longContextReasoningPer1MTokens: 10,
    webSearchPer1kRequests: 35,
    googleMapsPer1kRequests: 7,
  },
  // Gemini 1.5 Flash - with long context pricing (grounding: $14/1k, maps: $7/1k)
  // Output price includes thinking tokens
  "gemini-1.5-flash": {
    inputPer1MTokens: 0.075,
    outputPer1MTokens: 0.3,
    cacheReadPer1MTokens: 0.0075,
    reasoningPer1MTokens: 0.3,
    longContextThreshold: 128000,
    longContextInputPer1MTokens: 0.15,
    longContextOutputPer1MTokens: 0.6,
    longContextReasoningPer1MTokens: 0.6,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 7,
  },
  "gemini-1.5-flash-latest": {
    inputPer1MTokens: 0.075,
    outputPer1MTokens: 0.3,
    cacheReadPer1MTokens: 0.0075,
    reasoningPer1MTokens: 0.3,
    longContextThreshold: 128000,
    longContextInputPer1MTokens: 0.15,
    longContextOutputPer1MTokens: 0.6,
    longContextReasoningPer1MTokens: 0.6,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 7,
  },
  "gemini-1.5-flash-8b": {
    inputPer1MTokens: 0.0375,
    outputPer1MTokens: 0.15,
    cacheReadPer1MTokens: 0.00375,
    reasoningPer1MTokens: 0.15,
    longContextThreshold: 128000,
    longContextInputPer1MTokens: 0.075,
    longContextOutputPer1MTokens: 0.3,
    longContextReasoningPer1MTokens: 0.3,
    webSearchPer1kRequests: 14,
    googleMapsPer1kRequests: 7,
  },
  // Imagen 3 - image generation
  "imagen-3.0-generate-002": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.04,
    imageGenerationPricing: {
      "1024x1024": 0.04,
      "1536x1536": 0.08,
    },
  },
  "imagen-3.0-generate-001": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.04,
    imageGenerationPricing: {
      "1024x1024": 0.04,
      "1536x1536": 0.08,
    },
  },
  "imagen-3": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.04,
    imageGenerationPricing: {
      "1024x1024": 0.04,
      "1536x1536": 0.08,
    },
  },
  // Imagen 3 Fast
  "imagen-3.0-fast-generate-001": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.02,
    imageGenerationPricing: {
      "1024x1024": 0.02,
      "1536x1536": 0.04,
    },
  },
  "imagen-3-fast": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.02,
    imageGenerationPricing: {
      "1024x1024": 0.02,
      "1536x1536": 0.04,
    },
  },
  // Gemini 2.5 Flash Image - Native image generation
  // Deprecated; shutdown 2027-03-15 (migrate to gemini-3.1-flash-lite-image).
  // Output: $30/1M tokens. 1K (1024x1024) = 1290 tokens = $0.039 per image
  "gemini-2.5-flash-image": {
    inputPer1MTokens: 0.3, // Text/image input
    outputPer1MTokens: 2.5, // Text output (same as 2.5 Flash)
    imageOutputPer1MTokens: 30,
    imageOutputTokensBySize: {
      "1K": 1290,
    },
    imageGenerationPricing: {
      "1K": 0.039,
    },
    imageGenerationPerImage: 0.039,
    imageOutputDefaultSize: "1K",
  },
  // Verified 2026-10-01: https://ai.google.dev/gemini-api/docs/pricing
  // Gemini 3.8 TTS introductory rates through 2026-12-31; all rates below
  // double on 2027-01-01. Audio output is 25 tokens/second.
  "gemini-3.8-flash-tts": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 9,
    audioOutputPer1MTokens: 9,
    cacheReadPer1MTokens: 0.125,
    cacheStoragePer1MTokensPerHour: 0.5,
  },
  "gemini-3.8-flash-tts-batch": {
    inputPer1MTokens: 0.25,
    outputPer1MTokens: 4.5,
    audioOutputPer1MTokens: 4.5,
    cacheReadPer1MTokens: 0.0625,
    cacheStoragePer1MTokensPerHour: 0.5,
  },
  "gemini-3.8-flash-lite-tts": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 6,
    audioOutputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.125,
    cacheStoragePer1MTokensPerHour: 0.5,
  },
  "gemini-3.8-flash-lite-tts-batch": {
    inputPer1MTokens: 0.25,
    outputPer1MTokens: 3,
    audioOutputPer1MTokens: 3,
    cacheReadPer1MTokens: 0.0625,
    cacheStoragePer1MTokensPerHour: 0.5,
  },
  // Gemini 2.5 Flash TTS - Text-to-Speech
  "gemini-2.5-flash-tts": {
    inputPer1MTokens: 0.5, // Text input
    outputPer1MTokens: 10, // Audio output
  },
  "gemini-2.5-flash-tts-batch": {
    inputPer1MTokens: 0.25, // Batch pricing
    outputPer1MTokens: 5, // Batch pricing
  },
  // API model ID listed on the pricing page; same rates as gemini-2.5-flash-tts.
  "gemini-2.5-flash-preview-tts": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 10,
  },
  "gemini-2.5-flash-preview-tts-batch": {
    inputPer1MTokens: 0.25,
    outputPer1MTokens: 5,
  },
  // Gemini 2.5 Pro TTS - Text-to-Speech (higher quality)
  "gemini-2.5-pro-tts": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 20,
  },
  "gemini-2.5-pro-tts-batch": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 10,
  },
  // API model ID listed on the pricing page; same rates as gemini-2.5-pro-tts.
  "gemini-2.5-pro-preview-tts": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 20,
  },
  "gemini-2.5-pro-preview-tts-batch": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 10,
  },
  // Gemini 3.1 Flash TTS Preview - Text-to-Speech (audio: 25 tokens/second)
  "gemini-3.1-flash-tts-preview": {
    inputPer1MTokens: 1, // Text input
    outputPer1MTokens: 20, // Audio output
  },
  "gemini-3.1-flash-tts-preview-batch": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 10,
  },
  // Gemini 4 Live (released 2026-12-02, verified 2026-12-09) - priced
  // identically to gemini-3.8-live. 128K context; no caching or batch.
  // Input: $0.75 text, $3 audio (or $0.005/min), $1 image/video (or $0.002/min).
  // Output: $4.50 text, $12 audio incl. thinking (or $0.018/min).
  // Grounding $14/1k after the shared Gemini 3+ free tier.
  "gemini-4-live": {
    inputPer1MTokens: 0.75,
    audioInputPer1MTokens: 3,
    imageInputPer1MTokens: 1,
    videoInputPer1MTokens: 1,
    outputPer1MTokens: 4.5,
    audioOutputPer1MTokens: 12,
    audioInputPerMinute: 0.005,
    imageInputPerMinute: 0.002,
    videoInputPerMinute: 0.002,
    audioOutputPerMinute: 0.018,
    webSearchPer1kRequests: 14,
  },
  // Gemini 3.8 Live (released 2026-09-15) - low-latency audio-to-audio, the
  // current stable replacement for gemini-3.1-flash-live-preview. Same rates:
  // Input: $0.75 text, $3 audio (or $0.005/min), $1 image/video (or $0.002/min).
  // Output: $4.50 text, $12 audio incl. thinking (or $0.018/min).
  // Grounding $14/1k after the shared Gemini 3.x free tier.
  "gemini-3.8-live": {
    inputPer1MTokens: 0.75,
    audioInputPer1MTokens: 3,
    imageInputPer1MTokens: 1,
    videoInputPer1MTokens: 1,
    outputPer1MTokens: 4.5,
    audioOutputPer1MTokens: 12,
    audioInputPerMinute: 0.005,
    imageInputPerMinute: 0.002,
    videoInputPerMinute: 0.002,
    audioOutputPerMinute: 0.018,
    webSearchPer1kRequests: 14,
  },
  // Gemini 3.8 Live Extended Thinking - background reasoning during live
  // dialogue; priced identically to gemini-3.8-live (thinking tokens bill at
  // the audio output rate)
  "gemini-3.8-live-extended-thinking": {
    inputPer1MTokens: 0.75,
    audioInputPer1MTokens: 3,
    imageInputPer1MTokens: 1,
    videoInputPer1MTokens: 1,
    outputPer1MTokens: 4.5,
    audioOutputPer1MTokens: 12,
    audioInputPerMinute: 0.005,
    imageInputPerMinute: 0.002,
    videoInputPerMinute: 0.002,
    audioOutputPerMinute: 0.018,
    webSearchPer1kRequests: 14,
  },
  // Gemini 3.1 Flash Live Preview - Real-time audio dialogue
  // Input: $0.75 text, $3 audio (or $0.005/min), $1 image/video (or $0.002/min).
  // Output: $4.50 text, $12 audio (or $0.018/min). Grounding $14/1k after free tier.
  "gemini-3.1-flash-live-preview": {
    inputPer1MTokens: 0.75,
    audioInputPer1MTokens: 3,
    imageInputPer1MTokens: 1,
    videoInputPer1MTokens: 1,
    outputPer1MTokens: 4.5,
    audioOutputPer1MTokens: 12,
    audioInputPerMinute: 0.005,
    imageInputPerMinute: 0.002,
    videoInputPerMinute: 0.002,
    audioOutputPerMinute: 0.018,
    webSearchPer1kRequests: 14,
  },
  // Gemini 2.5 Flash Native Audio (Live API)
  // Input: $0.50 text, $3 audio/video. Output: $2 text, $12 audio
  "gemini-2.5-flash-native-audio-preview-12-2025": {
    inputPer1MTokens: 0.5,
    audioInputPer1MTokens: 3,
    videoInputPer1MTokens: 3,
    outputPer1MTokens: 2,
    audioOutputPer1MTokens: 12,
  },
  // Gemini 4 Live Translate (released 2026-12-02, verified 2026-12-09) -
  // priced identically to gemini-3.5-live-translate-preview. Audio bills at
  // 25 tokens/second ($0.0053/min in, $0.0315/min out).
  "gemini-4-live-translate": {
    inputPer1MTokens: 3.5,
    audioInputPer1MTokens: 3.5,
    outputPer1MTokens: 21,
    audioOutputPer1MTokens: 21,
  },
  // Gemini 3.5 Live Translate Preview - Speech-to-speech translation
  // Audio input: $3.50/1M, Audio output: $21/1M
  "gemini-3.5-live-translate-preview": {
    inputPer1MTokens: 3.5,
    audioInputPer1MTokens: 3.5,
    outputPer1MTokens: 21,
    audioOutputPer1MTokens: 21,
  },
  // Gemini Embedding 2 (GA 2026-04-22) - multimodal embeddings
  // Text: $0.20/1M. Image: $0.45/1M ($0.00012/image). Audio: $6.50/1M
  // ($0.00016/sec). Video: $12.00/1M ($0.00079/frame).
  "gemini-embedding-2": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0,
    imageInputPer1MTokens: 0.45,
    audioInputPer1MTokens: 6.5,
    videoInputPer1MTokens: 12,
  },
  // Gemini Embedding (text-only) - $0.15/1M input
  "gemini-embedding-001": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0,
  },
  // Gemini 2.5 Computer Use Preview - browser control agents
  "gemini-2.5-computer-use-preview-10-2025": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 10,
    longContextThreshold: 200000,
    longContextInputPer1MTokens: 2.5,
    longContextOutputPer1MTokens: 15,
  },
  // Gemini Robotics ER 2 Preview (2026-07-30; replaces ER 1.6)
  // Intro pricing through 2026-12-31; every rate doubles on 2027-01-01.
  "gemini-robotics-er-2-preview": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 5,
    cacheReadPer1MTokens: 0.1,
    cacheStoragePer1MTokensPerHour: 0.5,
    webSearchPer1kRequests: 14,
  },
  // Gemini Robotics ER 2 Streaming Preview (2026-07-30; no caching)
  // Intro pricing through 2026-12-31; $2/$10 from 2027-01-01.
  "gemini-robotics-er-2-streaming-preview": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 5,
    webSearchPer1kRequests: 14,
  },
  // Gemini Robotics ER 1.6 Preview (shutdown 2026-08-31)
  "gemini-robotics-er-1.6-preview": {
    inputPer1MTokens: 1,
    audioInputPer1MTokens: 2,
    outputPer1MTokens: 5,
    webSearchPer1kRequests: 14,
  },
  // Imagen 4 (deprecated 2026-06-15, shutdown 2026-08-17)
  "imagen-4.0-generate-001": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.04,
  },
  "imagen-4.0-ultra-generate-001": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.06,
  },
  "imagen-4.0-fast-generate-001": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.02,
  },
  // Veo — video generation (experimental_generateVideo), billed per second.
  // Priced via calculateVideoCost. Higher resolutions/audio can cost more on
  // some tiers; these are the standard per-second rates.
  "veo-2.0-generate-001": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.35,
  },
  "veo-3.0-generate-001": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.4, // includes audio
  },
  "veo-3.0-fast-generate-001": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.1, // 720p; $0.12 1080p, $0.30 4k
  },
  // Veo 3.1 — Standard: $0.40/s (720p/1080p), $0.60/s (4k)
  // Fast: $0.10/s (720p), $0.12/s (1080p), $0.30/s (4k)
  // Lite: $0.05/s (720p), $0.08/s (1080p); 4k not supported
  // Defaults below are the 720p rates.
  "veo-3.1-generate-001": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.4, // includes audio
  },
  "veo-3.1-generate-preview": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.4, // includes audio
  },
  "veo-3.1-fast-generate-001": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.1,
  },
  "veo-3.1-fast-generate-preview": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.1,
  },
  "veo-3.1-lite-generate-preview": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.05,
  },
  // TODO: Music generation (Lyria 3.5 — lyria-3.5 $0.08/song full, GA
  // 2026-09-03; Lyria 3 — lyria-3-clip-preview $0.04/song 30s,
  // lyria-3-pro-preview $0.08/song full) needs a per-request music pricing
  // type; not yet a first-class AI SDK modality.
};
