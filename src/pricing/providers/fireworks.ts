import type { ProviderPricing } from "../types";

// Source: https://fireworks.ai/pricing, https://docs.fireworks.ai/serverless/pricing (2026-12-09)
// Standard-tier rates; Priority, Fast, Ultra-fast, Flex and Spot variants are
// not modeled. Most pre-Oct 2026 entries have left serverless and are
// kept for historical usage; gpt-oss-120b leaves serverless on 2026-11-07.
export const fireworksPricing: ProviderPricing = {
  // Kimi
  "accounts/fireworks/models/kimi-k3p1-pro": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.2,
  },
  "accounts/fireworks/models/kimi-k3": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.3,
  },
  "accounts/fireworks/models/kimi-k2p6": {
    inputPer1MTokens: 0.95,
    outputPer1MTokens: 4,
  },
  "accounts/fireworks/models/kimi-k2p5": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 3,
  },
  // Late Nov 2026 additions (verified 2026-12-09)
  "accounts/fireworks/models/qwen4-max": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 4.5,
    cacheReadPer1MTokens: 0.075,
  },
  "accounts/fireworks/models/hy4-flash": {
    inputPer1MTokens: 0.07,
    outputPer1MTokens: 0.281,
    cacheReadPer1MTokens: 0.003,
  },
  "accounts/fireworks/models/inkling-2-mini": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.015,
  },
  "accounts/fireworks/models/inkling-2-small": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1,
    cacheReadPer1MTokens: 0.03,
  },
  // Paper Instruments LoRA on GLM-5.3 Flash (US capacity)
  "accounts/fireworks/models/ultramarine-1-flash-us": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.03,
  },
  // Rune 26B-A4B decision model (System One decisions API): input only,
  // cached input at 20% of the input rate.
  "accounts/fireworks/models/rune": {
    inputPer1MTokens: 0.042,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 0.0084,
  },
  // Fireworks-hosted Ember-1, Meta Muse Spark Open, NVIDIA Nemotron 3.5 Lightning
  "accounts/fireworks/models/ember-1": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.3,
  },
  "accounts/fireworks/models/muse-spark-open": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 4.25,
    cacheReadPer1MTokens: 0.15,
  },
  "accounts/fireworks/models/nemotron-lightning-3p5-30b-a3b": {
    inputPer1MTokens: 0.05,
    outputPer1MTokens: 0.2,
    cacheReadPer1MTokens: 0.01,
  },
  // DeepSeek
  "accounts/fireworks/models/deepseek-v4p1-flash": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
  },
  "accounts/fireworks/models/deepseek-v4p1-flash-1017": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
  },
  "accounts/fireworks/models/deepseek-v4-pro": {
    inputPer1MTokens: 1.74,
    outputPer1MTokens: 3.48,
    cacheReadPer1MTokens: 0.145,
  },
  "accounts/fireworks/models/deepseek-v3": {
    inputPer1MTokens: 0.56,
    outputPer1MTokens: 1.68,
    cacheReadPer1MTokens: 0.28,
  },
  "accounts/fireworks/models/deepseek-r1": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 8,
    reasoningPer1MTokens: 8,
  },
  // GLM
  "accounts/fireworks/models/glm-5p3": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.26,
  },
  "accounts/fireworks/models/glm-5p3-flash": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.03,
  },
  "accounts/fireworks/models/glm-5p1": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
  },
  "accounts/fireworks/models/glm-5": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 3.2,
  },
  "accounts/fireworks/models/glm-4p7": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.2,
  },
  // MiniMax
  "accounts/fireworks/models/minimax-m3": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.06,
  },
  "accounts/fireworks/models/minimax-m2p7": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
  },
  "accounts/fireworks/models/minimax-m2p5": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
  },
  // Qwen
  "accounts/fireworks/models/qwen3p8-max": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.25,
  },
  "accounts/fireworks/models/qwen3-vl-30b-a3b-thinking": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.6,
  },
  "accounts/fireworks/models/qwen3-235b": {
    inputPer1MTokens: 0.22,
    outputPer1MTokens: 0.88,
    cacheReadPer1MTokens: 0.11,
  },
  // GPT-OSS
  "accounts/fireworks/models/gpt-oss-120b": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.6,
    cacheReadPer1MTokens: 0.015,
  },
  "accounts/fireworks/models/gpt-oss-20b": {
    inputPer1MTokens: 0.07,
    outputPer1MTokens: 0.3,
  },
  // Llama 3.x
  "accounts/fireworks/models/llama-v3p3-70b-instruct": {
    inputPer1MTokens: 0.9,
    outputPer1MTokens: 0.9,
  },
};
