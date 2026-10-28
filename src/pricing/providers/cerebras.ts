import type { ProviderPricing } from "../types";

// Source: https://inference-docs.cerebras.ai/models/overview (2026-10-28)
// Per-token rates are on each model's docs page. Only gpt-oss-120b and
// qwen-3.8-27b remain; older entries are kept for historical usage.
// Cached tokens bill at the full input rate, so no cache-read rate is set.
export const cerebrasPricing: ProviderPricing = {
  "qwen-3.8-27b": {
    inputPer1MTokens: 0.99,
    outputPer1MTokens: 1.49,
  },
  "llama-3.3-70b": {
    inputPer1MTokens: 0.85,
    outputPer1MTokens: 1.2,
  },
  "llama3.3-70b": {
    inputPer1MTokens: 0.85,
    outputPer1MTokens: 1.2,
  },
  "llama3.1-8b": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.1,
  },
  "llama-4-scout-17b-16e-instruct": {
    inputPer1MTokens: 0.65,
    outputPer1MTokens: 0.85,
  },
  "qwen-3-32b": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 0.8,
  },
  "qwen-3-235b-a22b-instruct-2507": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 1.2,
  },
  "qwen-3-235b-a22b-thinking-2507": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 1.2,
    reasoningPer1MTokens: 1.2,
  },
  "qwen-3-coder-480b": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 2,
  },
  "gpt-oss-120b": {
    inputPer1MTokens: 0.35,
    outputPer1MTokens: 0.75,
  },
};
