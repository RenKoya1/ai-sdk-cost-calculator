import type { ProviderPricing } from "../types";

// Source: https://platform.moonshot.ai / OpenRouter (Jul 2026)
// Kimi K3 (released 2026-07-16): $3/$15 per 1M tokens, cache read $0.30
// (90% discount). Flat across the full 1M context window — no long-context
// surcharge. Thinking cannot be disabled; reasoning tokens billed as output.
export const moonshotPricing: ProviderPricing = {
  "kimi-k3": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.3,
    reasoningPer1MTokens: 15,
  },
  // Kimi K2.7 Code — agentic coding model, 256K context
  // $0.95/$4.00 per 1M, cache hit $0.30; batch = 60% of real-time rate
  "kimi-k2.7-code": {
    inputPer1MTokens: 0.95,
    outputPer1MTokens: 4,
    cacheReadPer1MTokens: 0.3,
  },
  // Kimi K2.6 (native Moonshot API id)
  "kimi-k2.6": {
    inputPer1MTokens: 0.75,
    outputPer1MTokens: 3.5,
    cacheReadPer1MTokens: 0.15,
  },
  // Kimi K2.5 / K2 Thinking legacy ids (rates match OpenRouter entries)
  "kimi-k2.5": {
    inputPer1MTokens: 0.44,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.22,
  },
  "kimi-k2-thinking": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.15,
    reasoningPer1MTokens: 2.5,
  },
};
