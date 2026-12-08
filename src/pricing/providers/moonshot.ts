import type { ProviderPricing } from "../types";

// Source: https://platform.kimi.ai/docs/pricing (2026-10-28; platform.moonshot.ai
// now redirects here)
// K3 series bill cache writes separately: the default 5m TTL costs the input
// rate, and the 1h TTL (2x input) needs customPricing. K2 models close to new
// users on 2026-10-31 and retire by the end of December 2026.
// Kimi K3 (released 2026-07-16): $3/$15 per 1M tokens, cache read $0.30
// (90% discount). Flat across the full 1M context window — no long-context
// surcharge. Thinking cannot be disabled; reasoning tokens billed as output.
// Web search tool: $0.005 per successful call ($5/1k); result tokens billed
// as prompt tokens. Batch API = 60% of standard price plus cache-write fees;
// since October 2026 it also covers k3.1-pro and k3 (not modeled).
// Re-verified 2026-12-09.
export const moonshotPricing: ProviderPricing = {
  // Kimi K3.1 Pro (Oct 2026) — 1M context, always-on thinking, flat pricing.
  "kimi-k3.1-pro": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.2,
    cacheWritePer1MTokens: 2,
    reasoningPer1MTokens: 10,
    webSearchPer1kRequests: 5,
  },
  "kimi-k3.1-pro-highspeed": {
    inputPer1MTokens: 4,
    outputPer1MTokens: 20,
    cacheReadPer1MTokens: 0.2,
    cacheWritePer1MTokens: 4,
    reasoningPer1MTokens: 20,
    webSearchPer1kRequests: 5,
  },
  "kimi-k3": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.3,
    cacheWritePer1MTokens: 3,
    reasoningPer1MTokens: 15,
    webSearchPer1kRequests: 5,
  },
  // Kimi K2.7 Code Highspeed — 2x K2.7 Code rates (verified 2026-12-09)
  "kimi-k2.7-code-highspeed": {
    inputPer1MTokens: 1.9,
    outputPer1MTokens: 8,
    cacheReadPer1MTokens: 0.38,
    webSearchPer1kRequests: 5,
  },
  // Kimi K2.7 Code — agentic coding model, 256K context
  // Cache hit cut to $0.19 (was $0.30)
  "kimi-k2.7-code": {
    inputPer1MTokens: 0.95,
    outputPer1MTokens: 4,
    cacheReadPer1MTokens: 0.19,
    webSearchPer1kRequests: 5,
  },
  // Kimi K2.6 — price raised 2026-08 ($0.75/$3.50 → $0.95/$4.00)
  "kimi-k2.6": {
    inputPer1MTokens: 0.95,
    outputPer1MTokens: 4,
    cacheReadPer1MTokens: 0.16,
    webSearchPer1kRequests: 5,
  },
  // Kimi K2.5 — retired 2026-08-31; kept for historical usage.
  "kimi-k2.5": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 3,
    cacheReadPer1MTokens: 0.1,
    webSearchPer1kRequests: 5,
  },
  // K2 Thinking — no longer on official platform docs (legacy OpenRouter rates)
  "kimi-k2-thinking": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.5,
    cacheReadPer1MTokens: 0.15,
    reasoningPer1MTokens: 2.5,
  },
};
