import type { ProviderPricing } from "../types";

// Source: https://platform.kimi.ai/docs/pricing (2026-08-11; platform.moonshot.ai
// now redirects here)
// Kimi K3 (released 2026-07-16): $3/$15 per 1M tokens, cache read $0.30
// (90% discount). Flat across the full 1M context window — no long-context
// surcharge. Thinking cannot be disabled; reasoning tokens billed as output.
// Web search tool: $0.005 per successful call ($5/1k); result tokens billed
// as prompt tokens. Batch API = 60% of standard price (k2.7-code/k2.6/k2.5
// only — not k3).
export const moonshotPricing: ProviderPricing = {
  "kimi-k3": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.3,
    reasoningPer1MTokens: 15,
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
  // Kimi K2.5 — price raised 2026-08 ($0.44/$2.00 → $0.60/$3.00)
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
