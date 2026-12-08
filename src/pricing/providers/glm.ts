import type { ProviderPricing } from "../types";

// Source: https://docs.z.ai/guides/overview/pricing (snapshot 2026-12-09)
// Z.ai (Zhipu) GLM models. Cache read = "Cached Input" tier.
// Free-tier models (glm-4.7-flash, glm-4.5-flash, glm-4.6v-flash) priced at 0.
export const glmPricing: ProviderPricing = {
  // Verified 2026-09-22: https://docs.z.ai/guides/overview/pricing
  "glm-5.3-flashx": {
    inputPer1MTokens: 0.37,
    outputPer1MTokens: 1.25,
    cacheReadPer1MTokens: 0.075,
  },
  // Verified 2026-11-10: listed under Text Models at the same rates as FlashX
  "glm-5.3-flashx-legal": {
    inputPer1MTokens: 0.37,
    outputPer1MTokens: 1.25,
    cacheReadPer1MTokens: 0.075,
  },
  // Text — GLM-5 family
  // GLM-5.4 (announced 2026-11-22, API ~2026-12-02; verified 2026-12-09):
  // GLM-5.3's rates, 1M context, 128K max output, thinking always on (billed
  // as output). Cache storage is free for a limited time. The built-in web
  // search tool ($0.01/use) is not modeled for GLM.
  "glm-5.4": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.26,
  },
  "glm-5.3": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.26,
  },
  "glm-5.3-flash": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.03,
  },
  "glm-5.2": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.26,
  },
  "glm-5.1": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.26,
  },
  "glm-5": {
    inputPer1MTokens: 1.0,
    outputPer1MTokens: 3.2,
    cacheReadPer1MTokens: 0.2,
  },
  "glm-5-turbo": {
    inputPer1MTokens: 1.2,
    outputPer1MTokens: 4.0,
    cacheReadPer1MTokens: 0.24,
  },

  // Text — GLM-4.7 family
  "glm-4.7": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.2,
    cacheReadPer1MTokens: 0.11,
  },
  "glm-4.7-flashx": {
    inputPer1MTokens: 0.07,
    outputPer1MTokens: 0.4,
    cacheReadPer1MTokens: 0.01,
  },
  "glm-4.7-flash": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
  },

  // Text — GLM-4.6
  "glm-4.6": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.2,
    cacheReadPer1MTokens: 0.11,
  },

  // Text — GLM-4.5 family
  "glm-4.5": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.2,
    cacheReadPer1MTokens: 0.11,
  },
  "glm-4.5-x": {
    inputPer1MTokens: 2.2,
    outputPer1MTokens: 8.9,
    cacheReadPer1MTokens: 0.45,
  },
  "glm-4.5-air": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 1.1,
    cacheReadPer1MTokens: 0.03,
  },
  "glm-4.5-airx": {
    inputPer1MTokens: 1.1,
    outputPer1MTokens: 4.5,
    cacheReadPer1MTokens: 0.22,
  },
  "glm-4.5-flash": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
  },

  // Vision
  "glm-5v-turbo": {
    inputPer1MTokens: 1.2,
    outputPer1MTokens: 4.0,
    cacheReadPer1MTokens: 0.24,
  },
  "glm-4.6v": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.9,
    cacheReadPer1MTokens: 0.05,
  },
  "glm-4.6v-flashx": {
    inputPer1MTokens: 0.04,
    outputPer1MTokens: 0.4,
    cacheReadPer1MTokens: 0.004,
  },
  // GLM-OCR — document/image text extraction, flat $0.03 in and out
  "glm-ocr": {
    inputPer1MTokens: 0.03,
    outputPer1MTokens: 0.03,
  },
  "glm-4.6v-flash": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
  },
  "glm-4.5v": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 1.8,
    cacheReadPer1MTokens: 0.11,
  },

  // Image generation — per docs.z.ai/guides/overview/pricing
  // Billed per image, uniform regardless of resolution.
  "glm-image": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.015,
  },
  "cogview-4": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.01,
  },
};
