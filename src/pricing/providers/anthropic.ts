import type { ProviderPricing } from "../types";

// Source: https://platform.claude.com/docs/en/about-claude/pricing (2026-11-10)
// Long context: Fable 5.2/5.1/5, Mythos 5.2/5.1/5, Opus 5.5/5, Opus 4.8/4.7/4.6, Sonnet 5.5/5, and
// Sonnet 4.6 include the full 1M context window at standard pricing (no >200K
// premium). Sonnet 4.5 keeps the legacy 1M-context beta premium above 200K.
// Haiku 5.5 is priced by prompt length: prompts over 100K tokens pay 5x.
// Native web search is $10/1k successful searches on the Claude API, plus
// standard input-token charges for search-generated content.
const nativeWebSearch = { webSearchPer1kRequests: 10 } as const;

export const anthropicPricing: ProviderPricing = {
  // Claude Fable 5.2 — 1M context (no long-context premium). Cache hits are
  // 0.025x base input ($0.20/1M); cache writes are the 5-minute rate. Fast mode
  // ($16/$80) is a request parameter, not modeled here. Without this entry,
  // suffix normalization would fall back to claude-fable-5 rates.
  "claude-fable-5-2": {
    inputPer1MTokens: 8,
    outputPer1MTokens: 40,
    cacheReadPer1MTokens: 0.2,
    cacheWritePer1MTokens: 10,
    ...nativeWebSearch,
  },
  // Claude Mythos 5.2 — same pricing as Fable 5.2 (limited availability)
  "claude-mythos-5-2": {
    inputPer1MTokens: 8,
    outputPer1MTokens: 40,
    cacheReadPer1MTokens: 0.2,
    cacheWritePer1MTokens: 10,
    ...nativeWebSearch,
  },
  // Claude Fable 5.1 — most capable model, 1M context (no long-context premium).
  // Cache hits are 0.025x base input ($0.25/1M) instead of the usual 0.1x.
  "claude-fable-5-1": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 50,
    cacheReadPer1MTokens: 0.25,
    cacheWritePer1MTokens: 12.5,
    ...nativeWebSearch,
  },
  // Claude Mythos 5.1 — same capabilities/pricing as Fable 5.1 (Project Glasswing)
  "claude-mythos-5-1": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 50,
    cacheReadPer1MTokens: 0.25,
    cacheWritePer1MTokens: 12.5,
    ...nativeWebSearch,
  },
  // Claude Fable 5 — previous flagship, 1M context (no long-context premium)
  "claude-fable-5": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 50,
    cacheReadPer1MTokens: 1,
    cacheWritePer1MTokens: 12.5,
    ...nativeWebSearch,
  },
  // Claude Mythos 5 — same capabilities/pricing as Fable 5 (Project Glasswing)
  "claude-mythos-5": {
    inputPer1MTokens: 10,
    outputPer1MTokens: 50,
    cacheReadPer1MTokens: 1,
    cacheWritePer1MTokens: 12.5,
    ...nativeWebSearch,
  },
  // Claude Opus 5.5 — 1M context at standard pricing. Cache hits are 0.05x
  // base input ($0.20/1M). Fast mode ($8/$40) is a request parameter, not
  // modeled here. Without this entry, suffix normalization would fall back to
  // claude-opus-5 rates.
  "claude-opus-5-5": {
    inputPer1MTokens: 4,
    outputPer1MTokens: 20,
    cacheReadPer1MTokens: 0.2,
    cacheWritePer1MTokens: 5,
    ...nativeWebSearch,
  },
  // Claude Opus 5 — 1M context at standard pricing, same rates as Opus 4.8.
  // Fast mode (speed: "fast", beta) bills $10/$50 instead; not modeled here
  // because it is a request parameter, not a distinct model ID.
  "claude-opus-5": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 25,
    cacheReadPer1MTokens: 0.5,
    cacheWritePer1MTokens: 6.25,
    ...nativeWebSearch,
  },
  // Claude Opus 4.8 — 1M context at standard pricing (no long-context premium)
  "claude-opus-4-8": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 25,
    cacheReadPer1MTokens: 0.5,
    cacheWritePer1MTokens: 6.25,
    ...nativeWebSearch,
  },
  // Claude Sonnet 5.5 — 1M context at standard pricing, 5-minute cache writes.
  // Cache hits dropped to 0.05x base input ($0.10/1M) on 2026-10-07.
  "claude-sonnet-5-5": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.1,
    cacheWritePer1MTokens: 2.5,
    ...nativeWebSearch,
  },
  // Claude Sonnet 5 — $2/$10 made permanent (announced 2026-08-11; formerly
  // intro pricing through 2026-08-31)
  "claude-sonnet-5": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.2,
    cacheWritePer1MTokens: 2.5,
    ...nativeWebSearch,
  },
  // Claude Haiku 5.5 — prompts over 100K tokens bill every category at 5x.
  // Batch ($0.05/$0.25, >100K $0.25/$1.25) is not modeled as a separate ID.
  "claude-haiku-5-5": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.01,
    cacheWritePer1MTokens: 0.125,
    longContextThreshold: 100000,
    longContextInputPer1MTokens: 0.5,
    longContextOutputPer1MTokens: 2.5,
    longContextCacheReadPer1MTokens: 0.05,
    longContextCacheWritePer1MTokens: 0.625,
    ...nativeWebSearch,
  },
  // Claude Opus 4.7
  "claude-opus-4-7": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 25,
    cacheReadPer1MTokens: 0.5,
    cacheWritePer1MTokens: 6.25,
    ...nativeWebSearch,
  },
  // Claude Opus 4.6
  "claude-opus-4-6": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 25,
    cacheReadPer1MTokens: 0.5,
    cacheWritePer1MTokens: 6.25,
    ...nativeWebSearch,
  },
  // Claude Sonnet 4.6
  "claude-sonnet-4-6": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.3,
    cacheWritePer1MTokens: 3.75,
    ...nativeWebSearch,
  },
  // Claude Opus 4.5
  "claude-opus-4-5": {
    inputPer1MTokens: 5,
    outputPer1MTokens: 25,
    cacheReadPer1MTokens: 0.5,
    cacheWritePer1MTokens: 6.25,
    ...nativeWebSearch,
  },
  // Claude Haiku 4.5
  "claude-haiku-4-5": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 5,
    cacheReadPer1MTokens: 0.1,
    cacheWritePer1MTokens: 1.25,
    ...nativeWebSearch,
  },
  // Claude Sonnet 4.5
  "claude-sonnet-4-5": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.3,
    cacheWritePer1MTokens: 3.75,
    longContextThreshold: 200000,
    longContextInputPer1MTokens: 6,
    longContextOutputPer1MTokens: 22.5,
    longContextCacheReadPer1MTokens: 0.6,
    longContextCacheWritePer1MTokens: 7.5,
    ...nativeWebSearch,
  },
  // Claude Opus 4.1
  "claude-opus-4-1": {
    inputPer1MTokens: 15,
    outputPer1MTokens: 75,
    cacheReadPer1MTokens: 1.5,
    cacheWritePer1MTokens: 18.75,
    ...nativeWebSearch,
  },
  // Claude Opus 4.0
  "claude-opus-4-0": {
    inputPer1MTokens: 15,
    outputPer1MTokens: 75,
    cacheReadPer1MTokens: 1.5,
    cacheWritePer1MTokens: 18.75,
    ...nativeWebSearch,
  },
  // Claude Sonnet 4.0
  "claude-sonnet-4-0": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.3,
    cacheWritePer1MTokens: 3.75,
    ...nativeWebSearch,
  },
  // Claude 3.7 Sonnet
  "claude-3-7-sonnet-latest": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.3,
    cacheWritePer1MTokens: 3.75,
    ...nativeWebSearch,
  },
  // Claude 3.5 Haiku
  "claude-3-5-haiku-latest": {
    inputPer1MTokens: 0.8,
    outputPer1MTokens: 4,
    cacheReadPer1MTokens: 0.08,
    cacheWritePer1MTokens: 1,
    ...nativeWebSearch,
  },
};
