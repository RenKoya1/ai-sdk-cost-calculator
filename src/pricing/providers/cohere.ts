import type { ModelPricing, ProviderPricing } from "../types";

// Source: https://cohere.com/pricing (Apr 2026)
const commandAPricing: ModelPricing = {
  inputPer1MTokens: 2.5,
  outputPer1MTokens: 10,
};

const commandRPricing: ModelPricing = {
  inputPer1MTokens: 0.15,
  outputPer1MTokens: 0.6,
};

const ayaExpansePricing: ModelPricing = {
  inputPer1MTokens: 0.5,
  outputPer1MTokens: 1.5,
};

const embedV3Pricing: ModelPricing = {
  inputPer1MTokens: 0.1,
  outputPer1MTokens: 0,
};

export const coherePricing: ProviderPricing = {
  // Command A — flagship
  "command-a-03-2025": commandAPricing,
  "command-a-reasoning-08-2025": {
    ...commandAPricing,
    reasoningPer1MTokens: 10,
  },
  "command-a-vision-07-2025": commandAPricing,
  // Command R+
  "command-r-plus": commandAPricing,
  "command-r-plus-08-2024": commandAPricing,
  "command-r-plus-04-2024": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
  },
  // Command R
  "command-r": commandRPricing,
  "command-r-08-2024": commandRPricing,
  "command-r-03-2024": ayaExpansePricing,
  // Command R7B
  "command-r7b-12-2024": {
    inputPer1MTokens: 0.0375,
    outputPer1MTokens: 0.15,
  },
  // Legacy Command
  "command": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 2,
  },
  "command-light": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.6,
  },
  // Aya
  "c4ai-aya-expanse-8b": ayaExpansePricing,
  "c4ai-aya-expanse-32b": ayaExpansePricing,
  // Embeddings (input-only; text embedding rate). https://cohere.com/pricing
  "embed-v4.0": {
    inputPer1MTokens: 0.12,
    outputPer1MTokens: 0,
  },
  "embed-english-v3.0": embedV3Pricing,
  "embed-multilingual-v3.0": embedV3Pricing,
};
