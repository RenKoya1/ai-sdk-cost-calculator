import type { ProviderPricing } from "../types";

// Source: https://developers.openai.com/api/docs/pricing (2026-12-09)
// The Responses API native web-search tool is $10/1k calls for supported
// models, plus search-content tokens at the model's input-token rate.
const nativeWebSearch = { webSearchPer1kRequests: 10 } as const;

export const openaiPricing: ProviderPricing = {
  // Verified 2026-09-22: https://developers.openai.com/api/docs/pricing
  // Voice-session duration only; delegated backend model/tool costs are separate.
  // Deprecated 2026-12-01 (shutdown 2027-06-01) in favor of gpt-live-1.1.
  "gpt-live-1": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    sessionPerMinute: 0.05,
  },
  // GPT-Live 1.1 (2026-11-19): $0.05 per active minute, billed per second.
  // WebRTC standby while inference is paused costs $0.02/min (also on
  // gpt-live-1); it is not modeled, so pass active seconds only and add
  // standby separately. https://developers.openai.com/api/docs/models/gpt-live-1.1
  "gpt-live-1.1": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    sessionPerMinute: 0.05,
  },
  // GPT-6 Astra — >272K input tokens applies the premium to the full request.
  // https://developers.openai.com/api/docs/models/gpt-6-astra
  "gpt-6-astra": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 50,
    cacheReadPer1MTokens: 1,
    cacheWritePer1MTokens: 12.5,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 20,
    longContextOutputPer1MTokens: 75,
    longContextCacheReadPer1MTokens: 2,
    longContextCacheWritePer1MTokens: 25,
    ...nativeWebSearch,
  },
  // GPT-6.2 Astra — 20% below GPT-6 Astra; cache hits are 5% of input.
  // Cache write is the 30-minute rate (12-hour is $20). >272K input doubles
  // input and cache rates and bills 1.5x output on the full request.
  // https://developers.openai.com/api/docs/models/gpt-6.2-astra (2026-11-19)
  "gpt-6.2-astra": {
    inputPer1MTokens: 8,
    outputPer1MTokens: 40,
    cacheReadPer1MTokens: 0.4,
    cacheWritePer1MTokens: 10,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 16,
    longContextOutputPer1MTokens: 60,
    longContextCacheReadPer1MTokens: 0.8,
    longContextCacheWritePer1MTokens: 20,
    ...nativeWebSearch,
  },
  // GPT-6.2 Sol — same rates as GPT-6.1 Sol. Cache write is the 30-minute
  // rate (12-hour is $5).
  // https://developers.openai.com/api/docs/models/gpt-6.2-sol (2026-11-19)
  "gpt-6.2-sol": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.1,
    cacheWritePer1MTokens: 2.5,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 15,
    longContextCacheReadPer1MTokens: 0.2,
    longContextCacheWritePer1MTokens: 5,
    ...nativeWebSearch,
  },
  // GPT-6.1 Sol — cache hits are 5% of input, versus 10% on GPT-6 Sol.
  // https://developers.openai.com/api/docs/models/gpt-6.1-sol
  "gpt-6.1-sol": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.1,
    cacheWritePer1MTokens: 2.5,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 15,
    longContextCacheReadPer1MTokens: 0.2,
    longContextCacheWritePer1MTokens: 5,
    ...nativeWebSearch,
  },
  // GPT-6.1 Terra — half of GPT-6.1 Sol's rates with the same >272K premium.
  // https://developers.openai.com/api/docs/models/gpt-6.1-terra (2026-10-26)
  "gpt-6.1-terra": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 5,
    cacheReadPer1MTokens: 0.05,
    cacheWritePer1MTokens: 1.25,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 2,
    longContextOutputPer1MTokens: 7.5,
    longContextCacheReadPer1MTokens: 0.1,
    longContextCacheWritePer1MTokens: 2.5,
    ...nativeWebSearch,
  },
  // GPT-6 Sol / Luna — same >272K whole-request premium as Astra (2x input and
  // cache, 1.5x output). No aliases are published.
  // https://openai.com/index/introducing-gpt-6-sol-and-luna/
  "gpt-6-sol": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.2,
    cacheWritePer1MTokens: 2.5,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 15,
    longContextCacheReadPer1MTokens: 0.4,
    longContextCacheWritePer1MTokens: 5,
    ...nativeWebSearch,
  },
  "gpt-6-luna": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.01,
    cacheWritePer1MTokens: 0.125,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 0.2,
    longContextOutputPer1MTokens: 0.75,
    longContextCacheReadPer1MTokens: 0.02,
    longContextCacheWritePer1MTokens: 0.25,
    ...nativeWebSearch,
  },
  // GPT-5.6 Series — GA 2026-07-09 (preview 2026-06-26). 1M context with a
  // >272K-input long-context premium (2x input / 1.5x output on the whole
  // request). Terra/Luna price cuts effective 2026-07-30. Cache reads 90% off;
  // cache writes 1.25x input (explicit opt-in caching, min 30-minute TTL).
  // Sol's $4 / $20 promotional pricing ended 2026-11-30; list rates apply
  // from 2026-12-01 (cache write 30-minute rate; 12-hour is $12.50).
  // https://developers.openai.com/api/docs/models/gpt-5.6-sol (2026-12-09)
  "gpt-5.6-sol": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 30,
    cacheReadPer1MTokens: 0.5,
    cacheWritePer1MTokens: 6.25,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 10,
    longContextOutputPer1MTokens: 45,
    longContextCacheReadPer1MTokens: 1,
    longContextCacheWritePer1MTokens: 12.5,
    ...nativeWebSearch,
  },
  // Official alias for GPT-5.6 Sol.
  "gpt-5.6": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 30,
    cacheReadPer1MTokens: 0.5,
    cacheWritePer1MTokens: 6.25,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 10,
    longContextOutputPer1MTokens: 45,
    longContextCacheReadPer1MTokens: 1,
    longContextCacheWritePer1MTokens: 12.5,
    ...nativeWebSearch,
  },
  "gpt-5.6-terra": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 12,
    cacheReadPer1MTokens: 0.2,
    cacheWritePer1MTokens: 2.5,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 18,
    longContextCacheReadPer1MTokens: 0.4,
    longContextCacheWritePer1MTokens: 5,
    ...nativeWebSearch,
  },
  "gpt-5.6-luna": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.02,
    cacheWritePer1MTokens: 0.25,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 0.4,
    longContextOutputPer1MTokens: 1.8,
    longContextCacheReadPer1MTokens: 0.04,
    longContextCacheWritePer1MTokens: 0.5,
    ...nativeWebSearch,
  },
  // GPT-6 Cyber — approval-gated security model. Cache write is the 30-minute
  // rate (12-hour is $50; >272K $100). The model page lists web search as
  // supported, so the standard tool fee applies.
  // https://developers.openai.com/api/docs/models/gpt-6-cyber (2026-12-09)
  "gpt-6-cyber": {
    inputPer1MTokens: 20,
    outputPer1MTokens: 100,
    cacheReadPer1MTokens: 2,
    cacheWritePer1MTokens: 25,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 40,
    longContextOutputPer1MTokens: 150,
    longContextCacheReadPer1MTokens: 4,
    longContextCacheWritePer1MTokens: 50,
    ...nativeWebSearch,
  },
  // GPT-6 Rosalind — trusted-access life-sciences model. Promotional pricing
  // (cut from $15 / $75 around 2026-11-18) through at least 2026-12-31.
  // Cache write is the 30-minute rate (12-hour is $25; >272K $50). FedRAMP
  // endpoints add 10% (not modeled). Web search is not priced.
  // https://developers.openai.com/api/docs/pricing (2026-12-09)
  "gpt-6-rosalind": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 50,
    cacheReadPer1MTokens: 1,
    cacheWritePer1MTokens: 12.5,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 20,
    longContextOutputPer1MTokens: 75,
    longContextCacheReadPer1MTokens: 2,
    longContextCacheWritePer1MTokens: 25,
  },
  // GPT-6 Astra for Law — promotional pricing through at least 2026-12-31.
  // Cache-write rates are not published. Long-context rates ($20 / $75 / $2)
  // are now listed; the row gives no threshold, so it uses GPT-6 Astra's
  // >272K whole-request rule. Web search is not priced.
  // https://developers.openai.com/api/docs/pricing (2026-11-19)
  "gpt-6-astra-law": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 50,
    cacheReadPer1MTokens: 1,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 20,
    longContextOutputPer1MTokens: 75,
    longContextCacheReadPer1MTokens: 2,
  },
  // GPT-6.2 Astra for Law — promotional pricing through at least 2026-12-31,
  // at GPT-6.2 Astra's rates. Cache write is the 30-minute rate (12-hour is
  // $20; long context $40). There is no model page listing tools, so web
  // search is not priced.
  // https://developers.openai.com/api/docs/pricing (2026-11-19)
  "gpt-6.2-astra-law": {
    inputPer1MTokens: 8,
    outputPer1MTokens: 40,
    cacheReadPer1MTokens: 0.4,
    cacheWritePer1MTokens: 10,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 16,
    longContextOutputPer1MTokens: 60,
    longContextCacheReadPer1MTokens: 0.8,
    longContextCacheWritePer1MTokens: 20,
  },
  // Healthcare configurations (2026-11-24, Responses API only) — promotional
  // pricing through at least 2026-12-31 at the base models' rates, with the
  // page-wide >272K whole-request rule. Cache write is the 30-minute rate
  // (12-hour: $20 / $40 long for 6.2 Astra, $5 / $10 for 6.2 Sol; unpublished
  // for 6 Astra and 6.1 Sol). Search uses a dedicated medical index with no
  // published fee, so web search is not priced.
  // https://developers.openai.com/api/docs/pricing (2026-12-09)
  "gpt-6.2-astra-healthcare": {
    inputPer1MTokens: 8,
    outputPer1MTokens: 40,
    cacheReadPer1MTokens: 0.4,
    cacheWritePer1MTokens: 10,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 16,
    longContextOutputPer1MTokens: 60,
    longContextCacheReadPer1MTokens: 0.8,
    longContextCacheWritePer1MTokens: 20,
  },
  "gpt-6.2-sol-healthcare": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.1,
    cacheWritePer1MTokens: 2.5,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 15,
    longContextCacheReadPer1MTokens: 0.2,
    longContextCacheWritePer1MTokens: 5,
  },
  "gpt-6-astra-healthcare": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 50,
    cacheReadPer1MTokens: 1,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 20,
    longContextOutputPer1MTokens: 75,
    longContextCacheReadPer1MTokens: 2,
  },
  "gpt-6.1-sol-healthcare": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.1,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 4,
    longContextOutputPer1MTokens: 15,
    longContextCacheReadPer1MTokens: 0.2,
  },
  // GPT-5.6 Cyber — approval-gated offensive/defensive security (2026-08-07)
  "gpt-5.6-cyber": {
    inputPer1MTokens: 12.5,
    outputPer1MTokens: 75,
    cacheReadPer1MTokens: 1.25,
    cacheWritePer1MTokens: 15.625,
    ...nativeWebSearch,
  },
  // GPT-5.5 Cyber — approval-gated; cache-write and long-context rates are
  // not published. No model page lists tools, so web search is not priced.
  "gpt-5.5-cyber": {
    inputPer1MTokens: 12.5,
    outputPer1MTokens: 75,
    cacheReadPer1MTokens: 1.25,
  },
  // GPT-Rosalind — trusted-access life-sciences models. Cache-write pricing
  // does not apply; research billing began 2026-10-05. Data-residency
  // endpoints add a 10% uplift that is not modeled here. No model page lists
  // tools, so web search is not priced.
  "gpt-rosalind-research": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 25,
    cacheReadPer1MTokens: 0.5,
  },
  "gpt-rosalind-discovery": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 25,
    cacheReadPer1MTokens: 0.5,
  },
  // Daybreak aliases currently route to GPT-5.6 Sol / Cyber (Blue is
  // deprecated but still routes to Sol at its post-promotion rates).
  "daybreak-blue-latest": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 30,
    cacheReadPer1MTokens: 0.5,
    cacheWritePer1MTokens: 6.25,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 10,
    longContextOutputPer1MTokens: 45,
    longContextCacheReadPer1MTokens: 1,
    longContextCacheWritePer1MTokens: 12.5,
    ...nativeWebSearch,
  },
  "daybreak-red-latest": {
    inputPer1MTokens: 12.5,
    outputPer1MTokens: 75,
    cacheReadPer1MTokens: 1.25,
    cacheWritePer1MTokens: 15.625,
    ...nativeWebSearch,
  },
  // GPT-5.5 Series
  "gpt-5.5": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 30,
    cacheReadPer1MTokens: 0.5,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 10,
    longContextOutputPer1MTokens: 45,
    longContextCacheReadPer1MTokens: 1.0,
    ...nativeWebSearch,
  },
  "gpt-5.5-pro": {
    inputPer1MTokens: 30,
    outputPer1MTokens: 180,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 60,
    longContextOutputPer1MTokens: 270,
    ...nativeWebSearch,
  },
  // GPT-5.4 Series
  "gpt-5.4": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.25,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 5.0,
    longContextOutputPer1MTokens: 22.5,
    longContextCacheReadPer1MTokens: 0.5,
    ...nativeWebSearch,
  },
  "gpt-5.4-mini": {
    inputPer1MTokens: 0.75,
    outputPer1MTokens: 4.5,
    cacheReadPer1MTokens: 0.075,
    ...nativeWebSearch,
  },
  "gpt-5.4-nano": {
    inputPer1MTokens: 0.20,
    outputPer1MTokens: 1.25,
    cacheReadPer1MTokens: 0.02,
    ...nativeWebSearch,
  },
  "gpt-5.4-pro": {
    inputPer1MTokens: 30,
    outputPer1MTokens: 180,
    longContextThreshold: 272000,
    longContextInputPer1MTokens: 60,
    longContextOutputPer1MTokens: 270,
    ...nativeWebSearch,
  },
  // GPT-5 Series
  "gpt-5.2": {
    inputPer1MTokens: 1.75,
    outputPer1MTokens: 14,
    cacheReadPer1MTokens: 0.175,
    ...nativeWebSearch,
  },
  "gpt-5.1": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.125,
    ...nativeWebSearch,
  },
  // gpt-5, gpt-5-mini, gpt-5-nano, gpt-5-pro, o3 and o3-pro (and their dated
  // snapshots) shut down on 2026-12-11 with no reroute; kept for historical
  // usage.
  "gpt-5": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.125,
    ...nativeWebSearch,
  },
  "gpt-5-mini": {
    inputPer1MTokens: 0.25,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.025,
    ...nativeWebSearch,
  },
  "gpt-5-nano": {
    inputPer1MTokens: 0.05,
    outputPer1MTokens: 0.4,
    cacheReadPer1MTokens: 0.005,
    ...nativeWebSearch,
  },
  // GPT-5 Chat Latest variants
  // chat-latest — generic alias for the latest ChatGPT Instant model
  // (snapshot updated 2026-08-06; currently gpt-5.5-chat rates)
  "chat-latest": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 30,
    cacheReadPer1MTokens: 0.5,
    ...nativeWebSearch,
  },
  "gpt-5.5-chat-latest": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 30,
    cacheReadPer1MTokens: 0.5,
  },
  "gpt-5.2-chat-latest": {
    inputPer1MTokens: 1.75,
    outputPer1MTokens: 14,
    cacheReadPer1MTokens: 0.175,
  },
  "gpt-5.1-chat-latest": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.125,
  },
  "gpt-5-chat-latest": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.125,
  },
  // GPT-5 Codex variants
  "gpt-5.3-codex": {
    inputPer1MTokens: 1.75,
    outputPer1MTokens: 14,
    cacheReadPer1MTokens: 0.175,
  },
  "gpt-5.2-codex": {
    inputPer1MTokens: 1.75,
    outputPer1MTokens: 14,
    cacheReadPer1MTokens: 0.175,
  },
  "gpt-5.1-codex-max": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.125,
  },
  "gpt-5.1-codex": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.125,
  },
  "gpt-5.1-codex-mini": {
    inputPer1MTokens: 0.25,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.025,
  },
  "gpt-5-codex": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.125,
  },
  "codex-mini-latest": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.375,
  },
  // GPT-5 Pro variants
  "gpt-5.2-pro": {
    inputPer1MTokens: 21,
    outputPer1MTokens: 168,
    ...nativeWebSearch,
  },
  "gpt-5-pro": {
    inputPer1MTokens: 15,
    outputPer1MTokens: 120,
    ...nativeWebSearch,
  },
  // GPT-5 Search
  "gpt-5-search-api": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.125,
    ...nativeWebSearch,
  },
  // GPT-4o (web search: $10/1k calls + tokens at model rate)
  "gpt-4o": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 1.25,
    webSearchPer1kRequests: 10,
  },
  "gpt-4o-2024-11-20": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 1.25,
    webSearchPer1kRequests: 10,
  },
  "gpt-4o-2024-08-06": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 1.25,
    webSearchPer1kRequests: 10,
  },
  "gpt-4o-2024-05-13": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 15,
    ...nativeWebSearch,
  },
  // Legacy non-reasoning web-search preview models: $25/1k calls; search
  // content tokens are free rather than billed at the model input rate.
  "gpt-4o-search-preview": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 10,
    webSearchPer1kRequests: 25,
  },
  // GPT-4o Audio Preview
  "gpt-4o-audio-preview": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 10,
  },
  "gpt-4o-audio-preview-2024-10-01": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 10,
  },
  // GPT-4o Realtime Preview
  "gpt-4o-realtime-preview": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 20,
    cacheReadPer1MTokens: 2.5,
  },
  // GPT-4o-mini (web search: $10/1k calls + fixed 8k tokens per call)
  "gpt-4o-mini": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.6,
    cacheReadPer1MTokens: 0.075,
    webSearchPer1kRequests: 10,
    webSearchTokensPerRequest: 8000,
  },
  "gpt-4o-mini-2024-07-18": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.6,
    cacheReadPer1MTokens: 0.075,
    webSearchPer1kRequests: 10,
    webSearchTokensPerRequest: 8000,
  },
  // GPT-4o-mini variants
  "gpt-4o-mini-search-preview": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.6,
    webSearchPer1kRequests: 25,
  },
  "gpt-4o-mini-audio-preview": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.6,
  },
  "gpt-4o-mini-realtime-preview": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.4,
    cacheReadPer1MTokens: 0.3,
  },
  // GPT-4.1 Series (web search: $10/1k calls + tokens at model rate)
  "gpt-4.1": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 8,
    cacheReadPer1MTokens: 0.5,
    webSearchPer1kRequests: 10,
  },
  "gpt-4.1-mini": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 1.6,
    cacheReadPer1MTokens: 0.1,
    webSearchPer1kRequests: 10,
    webSearchTokensPerRequest: 8000,
  },
  "gpt-4.1-nano": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.4,
    cacheReadPer1MTokens: 0.025,
    webSearchPer1kRequests: 10,
  },
  // GPT-4.5 Series
  "gpt-4.5-preview": {
    inputPer1MTokens: 75,
    outputPer1MTokens: 150,
  },
  // GPT-4 Turbo
  "gpt-4-turbo": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 30,
  },
  "gpt-4-turbo-2024-04-09": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 30,
  },
  // GPT-4
  "gpt-4": {
    inputPer1MTokens: 30,
    outputPer1MTokens: 60,
  },
  "gpt-4-32k": {
    inputPer1MTokens: 60,
    outputPer1MTokens: 120,
  },
  // GPT-3.5 Turbo
  "gpt-3.5-turbo": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 1.5,
  },
  "gpt-3.5-turbo-0125": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 1.5,
  },
  // GPT Realtime (audio streaming)
  // gpt-realtime-2.1 / -mini (2026-07-06): text 4/24 (mini 0.6/2.4),
  // audio 32/64 (mini 10/20), image input 5 (mini 0.8)
  "gpt-realtime-2.1": {
    inputPer1MTokens: 4,
    outputPer1MTokens: 24,
    cacheReadPer1MTokens: 0.4,
    audioInputPer1MTokens: 32,
    audioOutputPer1MTokens: 64,
    imageInputPer1MTokens: 5,
  },
  "gpt-realtime-2.1-mini": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.4,
    cacheReadPer1MTokens: 0.06,
    audioInputPer1MTokens: 10,
    audioOutputPer1MTokens: 20,
    imageInputPer1MTokens: 0.8,
  },
  // gpt-realtime-2 (2026-05-07): text $4/$24, audio $32/$64, cached $0.40
  "gpt-realtime-2": {
    inputPer1MTokens: 4,
    outputPer1MTokens: 24,
    cacheReadPer1MTokens: 0.4,
    audioInputPer1MTokens: 32,
    audioOutputPer1MTokens: 64,
  },
  "gpt-realtime-1.5": {
    inputPer1MTokens: 4,
    outputPer1MTokens: 16,
    cacheReadPer1MTokens: 0.4,
    audioInputPer1MTokens: 32,
    audioOutputPer1MTokens: 64,
  },
  "gpt-realtime": {
    inputPer1MTokens: 4,
    outputPer1MTokens: 16,
    cacheReadPer1MTokens: 0.4,
    audioInputPer1MTokens: 32,
    audioOutputPer1MTokens: 64,
  },
  "gpt-realtime-mini": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.4,
    cacheReadPer1MTokens: 0.06,
    audioInputPer1MTokens: 10,
    audioOutputPer1MTokens: 20,
  },
  // GPT Audio
  "gpt-audio-1.5": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 10,
    audioInputPer1MTokens: 32,
    audioOutputPer1MTokens: 64,
  },
  "gpt-audio": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 10,
    audioInputPer1MTokens: 32,
    audioOutputPer1MTokens: 64,
  },
  "gpt-audio-mini": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.4,
    audioInputPer1MTokens: 10,
    audioOutputPer1MTokens: 20,
  },
  // Computer Use Preview
  "computer-use-preview": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 12,
  },
  // o1
  "o1": {
    inputPer1MTokens: 15,
    outputPer1MTokens: 60,
    cacheReadPer1MTokens: 7.5,
    reasoningPer1MTokens: 60,
  },
  "o1-2024-12-17": {
    inputPer1MTokens: 15,
    outputPer1MTokens: 60,
    cacheReadPer1MTokens: 7.5,
    reasoningPer1MTokens: 60,
  },
  "o1-preview": {
    inputPer1MTokens: 15,
    outputPer1MTokens: 60,
    reasoningPer1MTokens: 60,
  },
  "o1-mini": {
    inputPer1MTokens: 1.1,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.55,
    reasoningPer1MTokens: 4.4,
  },
  "o1-pro": {
    inputPer1MTokens: 150,
    outputPer1MTokens: 600,
    reasoningPer1MTokens: 600,
  },
  // o3 (80% price reduction applied June 2025)
  "o3": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 8,
    cacheReadPer1MTokens: 0.5,
    reasoningPer1MTokens: 8,
    ...nativeWebSearch,
  },
  "o3-mini": {
    inputPer1MTokens: 1.1,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.55,
    reasoningPer1MTokens: 4.4,
  },
  "o3-pro": {
    inputPer1MTokens: 20,
    outputPer1MTokens: 80,
    reasoningPer1MTokens: 80,
    ...nativeWebSearch,
  },
  "o3-deep-research": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 40,
    cacheReadPer1MTokens: 2.5,
    reasoningPer1MTokens: 40,
    ...nativeWebSearch,
  },
  // o4-mini
  "o4-mini": {
    inputPer1MTokens: 1.1,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.275,
    reasoningPer1MTokens: 4.4,
    ...nativeWebSearch,
  },
  "o4-mini-deep-research": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 8,
    cacheReadPer1MTokens: 0.5,
    reasoningPer1MTokens: 8,
    ...nativeWebSearch,
  },
  // DALL-E 3
  "dall-e-3": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.04, // Default: standard 1024x1024
    imageGenerationPricing: {
      "1024x1024": 0.04,
      "1024x1792": 0.08,
      "1792x1024": 0.08,
      "hd-1024x1024": 0.08,
      "hd-1024x1792": 0.12,
      "hd-1792x1024": 0.12,
    },
  },
  // DALL-E 2
  "dall-e-2": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.02, // Default: 1024x1024
    imageGenerationPricing: {
      "1024x1024": 0.02,
      "512x512": 0.018,
      "256x256": 0.016,
    },
  },
  // GPT Image Models — dedicated image generation.
  // GPT Image 2.5 uses actual output token usage; quality and size alone do not
  // determine the cost. Both models share rates, but consume different tokens.
  // Source: https://developers.openai.com/api/docs/pricing#image-generation
  "gpt-image-2.5-sunburst": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 1.25,
    imageInputPer1MTokens: 8,
    imageCacheReadPer1MTokens: 2,
    imageOutputPer1MTokens: 30,
    imageOutputOnly: true,
  },
  "gpt-image-2.5-flare": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 1.25,
    imageInputPer1MTokens: 8,
    imageCacheReadPer1MTokens: 2,
    imageOutputPer1MTokens: 30,
    imageOutputOnly: true,
  },
  // GPT Image 2.6 — same token rates as 2.5 (https://developers.openai.com/api/docs/pricing, 2026-11-10).
  "gpt-image-2.6-sunburst": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 1.25,
    imageInputPer1MTokens: 8,
    imageCacheReadPer1MTokens: 2,
    imageOutputPer1MTokens: 30,
    imageOutputOnly: true,
  },
  "gpt-image-2.6-flare": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 1.25,
    imageInputPer1MTokens: 8,
    imageCacheReadPer1MTokens: 2,
    imageOutputPer1MTokens: 30,
    imageOutputOnly: true,
  },
  // Earlier models retain per-image estimates unless imageOutputTokens is
  // supplied. Keys in imageGenerationPricing are quality-prefixed per size
  // (`low-`/`medium-`/`high-`); bare sizes and `auto` estimate medium quality for
  // backwards compatibility. Token rates bill text prompts and reference images;
  // image output uses the per-image estimate or explicit imageOutputTokens.
  // Source: https://developers.openai.com/api/docs/guides/image-generation (2026-09-10)
  //
  // gpt-image-2 (Apr 2026): text in $5, image in $8, image out $30 /1M.
  "gpt-image-2": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 1.25,
    imageInputPer1MTokens: 8,
    imageCacheReadPer1MTokens: 2,
    imageOutputPer1MTokens: 30,
    imageGenerationPerImage: 0.053, // Default: medium 1024x1024
    imageGenerationPricing: {
      "low-1024x1024": 0.006, "1024x1024": 0.053, "medium-1024x1024": 0.053, "high-1024x1024": 0.211,
      "low-1024x1536": 0.005, "1024x1536": 0.041, "medium-1024x1536": 0.041, "high-1024x1536": 0.165,
      "low-1536x1024": 0.005, "1536x1024": 0.041, "medium-1536x1024": 0.041, "high-1536x1024": 0.165,
      "auto": 0.053,
    },
  },
  // gpt-image-1.5 (and its 2025-12-16 snapshot), chatgpt-image-latest and
  // gpt-image-1-mini shut down on 2026-12-01 with no reroute; kept for
  // historical usage.
  // gpt-image-1.5: text in $5, image in $8, image out $32 /1M.
  "gpt-image-1.5": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 1.25,
    imageInputPer1MTokens: 8,
    imageCacheReadPer1MTokens: 2,
    imageOutputPer1MTokens: 32,
    imageGenerationPerImage: 0.034, // Default: medium 1024x1024
    imageGenerationPricing: {
      "low-1024x1024": 0.009, "1024x1024": 0.034, "medium-1024x1024": 0.034, "high-1024x1024": 0.133,
      "low-1024x1536": 0.013, "1024x1536": 0.050, "medium-1024x1536": 0.050, "high-1024x1536": 0.200,
      "low-1536x1024": 0.013, "1536x1024": 0.050, "medium-1536x1024": 0.050, "high-1536x1024": 0.200,
      "auto": 0.034,
    },
  },
  // chatgpt-image-latest tracks the latest GPT Image model (currently 1.5-class).
  "chatgpt-image-latest": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 1.25,
    imageInputPer1MTokens: 8,
    imageCacheReadPer1MTokens: 2,
    imageOutputPer1MTokens: 32,
    imageGenerationPerImage: 0.034,
    imageGenerationPricing: {
      "low-1024x1024": 0.009, "1024x1024": 0.034, "medium-1024x1024": 0.034, "high-1024x1024": 0.133,
      "low-1024x1536": 0.013, "1024x1536": 0.050, "medium-1024x1536": 0.050, "high-1024x1536": 0.200,
      "low-1536x1024": 0.013, "1536x1024": 0.050, "medium-1536x1024": 0.050, "high-1536x1024": 0.200,
      "auto": 0.034,
    },
  },
  // gpt-image-1: text in $5, image out $40 /1M. Shut down 2026-10-23.
  "gpt-image-1": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 1.25,
    imageInputPer1MTokens: 10,
    imageCacheReadPer1MTokens: 2.5,
    imageOutputPer1MTokens: 40,
    imageGenerationPerImage: 0.042, // Default: medium 1024x1024
    imageGenerationPricing: {
      "low-1024x1024": 0.011, "1024x1024": 0.042, "medium-1024x1024": 0.042, "high-1024x1024": 0.167,
      "low-1024x1536": 0.016, "1024x1536": 0.063, "medium-1024x1536": 0.063, "high-1024x1536": 0.250,
      "low-1536x1024": 0.016, "1536x1024": 0.063, "medium-1536x1024": 0.063, "high-1536x1024": 0.250,
      "auto": 0.042,
    },
  },
  // gpt-image-1-mini: text in $2, image in $2.50, image out $8 /1M.
  "gpt-image-1-mini": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 0.2,
    imageInputPer1MTokens: 2.5,
    imageCacheReadPer1MTokens: 0.25,
    imageOutputPer1MTokens: 8,
    imageGenerationPerImage: 0.011, // Default: medium 1024x1024
    imageGenerationPricing: {
      "low-1024x1024": 0.005, "1024x1024": 0.011, "medium-1024x1024": 0.011, "high-1024x1024": 0.036,
      "low-1024x1536": 0.006, "1024x1536": 0.015, "medium-1024x1536": 0.015, "high-1024x1536": 0.052,
      "low-1536x1024": 0.006, "1536x1024": 0.015, "medium-1536x1024": 0.015, "high-1536x1024": 0.052,
      "auto": 0.011,
    },
  },

  // Embeddings (input-only; embeddings have no output tokens).
  // Prices stable since 2024. https://openai.com/api/pricing/
  "text-embedding-3-small": {
    inputPer1MTokens: 0.02,
    outputPer1MTokens: 0,
  },
  "text-embedding-3-large": {
    inputPer1MTokens: 0.13,
    outputPer1MTokens: 0,
  },
  "text-embedding-ada-002": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0,
  },

  // Text-to-speech. tts-1/tts-1-hd bill per input character (stable since 2023);
  // gpt-4o-mini-tts bills per token (text in + audio out).
  "tts-1": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    speechPer1MCharacters: 15,
  },
  "tts-1-hd": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    speechPer1MCharacters: 30,
  },
  "gpt-4o-mini-tts": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 0,
    audioOutputPer1MTokens: 12,
  },

  // Transcription. Per-minute models bill on audio duration;
  // gpt-4o-transcribe models bill per token (audio in + text out).
  "gpt-transcribe": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.0045,
  },
  "gpt-live-transcribe": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.017,
  },
  "gpt-realtime-whisper": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.017,
  },
  "gpt-realtime-translate": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.034,
  },
  "whisper-1": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.006,
  },
  "gpt-4o-transcribe": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 10,
    audioInputPer1MTokens: 6,
  },
  "gpt-4o-transcribe-diarize": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 10,
    audioInputPer1MTokens: 6,
  },
  "gpt-4o-mini-transcribe": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 5,
    audioInputPer1MTokens: 3,
  },

  // Sora video generation (per second; sora-2-pro base rate is 720p —
  // 1024p $0.50/s, 1080p $0.70/s not representable per-resolution)
  "sora-2": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.1,
  },
  "sora-2-pro": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    videoGenerationPerSecond: 0.3,
  },
};

// Official Daybreak IDs include the gpt- prefix. Keep the existing unprefixed
// IDs above available for callers that already use them.
// The pricing and deprecations pages name GPT-5.5 Cyber gpt-5.5-cyber-preview
// (deprecated, shutdown 2027-02-01).
openaiPricing["gpt-5.5-cyber-preview"] = { ...openaiPricing["gpt-5.5-cyber"] };
openaiPricing["gpt-daybreak-blue-latest"] = { ...openaiPricing["daybreak-blue-latest"] };
openaiPricing["gpt-daybreak-red-latest"] = { ...openaiPricing["daybreak-red-latest"] };
