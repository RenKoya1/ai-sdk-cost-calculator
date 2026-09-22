import type { ProviderPricing } from "../types";

// Source: https://api-docs.deepseek.com/quick_start/pricing (verified 2026-09-17)
// DeepSeek uses cache hit/miss pricing plus time-of-day pricing: peak hours are
// 01:00-04:00 and 06:00-10:00 UTC Mon-Fri, all other hours are off-peak at 50%
// of the peak rate. Rates below are PEAK (full price) so estimates never come
// in under the invoice; halve them for off-peak traffic.
// The "significant price increase" the docs warned about landed with V4.1:
// Flash went $0.14/$0.28 -> $0.30/$1.20 peak. The V4 Pro route now serves Flash.
export const deepseekPricing: ProviderPricing = {
  // DeepSeek V4.1 Flash — served on the `deepseek-flash` route (released
  // 2026-09-10). 1M context, 384K max output, native image input; thinking and
  // non-thinking are the same price. Cache hit $0.006 peak / $0.003 off-peak.
  "deepseek-flash": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
  },
  // Not a native API id — gateways (OpenRouter et al.) expose the same model
  // under its version number, so price it identically to `deepseek-flash`.
  "deepseek-v4.1-flash": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
  },
  // Since 2026-09-14 04:00 UTC this route serves and bills V4.1 Flash.
  // https://api-docs.deepseek.com/news/news260910/ (verified 2026-09-22)
  "deepseek-v4-pro": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
  },
  // Retired V4 routes. Still accepted by the API and served by (and billed as)
  // the current Flash model.
  "deepseek-v4-flash": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
  },
  "deepseek-v4-flash-vision-exp": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
  },
  // deepseek-chat / deepseek-reasoner: retired 2026-07-24 and off the official
  // page; kept as legacy aliases at Flash rates for old call sites
  "deepseek-chat": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
  },
  "deepseek-reasoner": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
    reasoningPer1MTokens: 1.2,
  },
  "deepseek-v3": {
    inputPer1MTokens: 0.28,
    outputPer1MTokens: 0.42,
    cacheReadPer1MTokens: 0.028,
  },
  "deepseek-v3.2": {
    inputPer1MTokens: 0.28,
    outputPer1MTokens: 0.42,
    cacheReadPer1MTokens: 0.028,
  },
  "deepseek-v3.2-exp": {
    inputPer1MTokens: 0.28,
    outputPer1MTokens: 0.42,
    cacheReadPer1MTokens: 0.028,
  },
  "deepseek-r1": {
    inputPer1MTokens: 0.56,
    outputPer1MTokens: 2.19,
    cacheReadPer1MTokens: 0.14,
    reasoningPer1MTokens: 2.19,
  },
  "deepseek-r1-0528": {
    inputPer1MTokens: 0.56,
    outputPer1MTokens: 2.19,
    cacheReadPer1MTokens: 0.14,
    reasoningPer1MTokens: 2.19,
  },
  // DeepSeek R1 Distill variants
  "deepseek-r1-distill-llama-70b": {
    inputPer1MTokens: 0.56,
    outputPer1MTokens: 0.77,
    cacheReadPer1MTokens: 0.14,
  },
  "deepseek-r1-distill-qwen-32b": {
    inputPer1MTokens: 0.28,
    outputPer1MTokens: 0.42,
    cacheReadPer1MTokens: 0.07,
  },
  // DeepSeek Coder V2
  "deepseek-coder": {
    inputPer1MTokens: 0.14,
    outputPer1MTokens: 0.28,
    cacheReadPer1MTokens: 0.014,
  },
};
