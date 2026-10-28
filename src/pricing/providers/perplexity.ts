import type { ProviderPricing } from "../types";

// Source: https://docs.perplexity.ai/docs/legacy/sonar/models (2026-10-28)
// Sonar Chat Completions support ended 2026-09-27; these legacy rates apply to
// customers with continued Sonar access.
// Perplexity models are search-native with request fees based on context size
// Request fees (per 1k requests): Low $5-6, Medium $8-10, High $12-14
export const perplexityPricing: ProviderPricing = {
  // Sonar - Most affordable search model
  sonar: {
    inputPer1MTokens: 1,
    outputPer1MTokens: 1,
    webSearchPer1kRequests: 5, // Low context
  },
  "sonar-small": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 1,
    webSearchPer1kRequests: 5,
  },
  // Sonar Pro - Higher quality search
  "sonar-pro": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    webSearchPer1kRequests: 6, // Low context for pro
  },
  // Sonar Reasoning - With reasoning capabilities
  "sonar-reasoning": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 5,
    reasoningPer1MTokens: 5,
    webSearchPer1kRequests: 5,
  },
  // Sonar Reasoning Pro - Advanced reasoning + search
  "sonar-reasoning-pro": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 8,
    reasoningPer1MTokens: 8,
    webSearchPer1kRequests: 6,
  },
  // Sonar Deep Research - Comprehensive research mode
  // Reasoning tokens are $3/1M. Citation tokens ($2/1M) are not modeled.
  "sonar-deep-research": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 8,
    reasoningPer1MTokens: 3,
    webSearchPer1kRequests: 5,
  },
  // Embeddings (GA Feb 2026)
  "pplx-embed-v1-0.6b": {
    inputPer1MTokens: 0.004,
    outputPer1MTokens: 0,
  },
  "pplx-embed-v1-4b": {
    inputPer1MTokens: 0.03,
    outputPer1MTokens: 0,
  },
  "pplx-embed-context-v1-0.6b": {
    inputPer1MTokens: 0.008,
    outputPer1MTokens: 0,
  },
  "pplx-embed-context-v1-4b": {
    inputPer1MTokens: 0.05,
    outputPer1MTokens: 0,
  },
};
