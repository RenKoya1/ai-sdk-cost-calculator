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
  // Contextual embeddings v2 (Nov 2026, verified 2026-12-09): text and image
  // tokens priced separately.
  "pplx-embed-v2-context-9b": {
    inputPer1MTokens: 0.12,
    outputPer1MTokens: 0,
    imageInputPer1MTokens: 0.42,
  },
  "pplx-embed-v2-context-0.6b": {
    inputPer1MTokens: 0.02,
    outputPer1MTokens: 0,
    imageInputPer1MTokens: 0.4,
  },
  // Decisions API v1.3 (Nov 2026): input only. Web grounding is $0.001 per
  // search; its $0.10-per-request cap and the $0.0005 per URL fetch are not
  // modeled.
  "pplx-decider-v1.3": {
    inputPer1MTokens: 0.02,
    outputPer1MTokens: 0,
    webSearchPer1kRequests: 1,
  },
  "pplx-decider-flash-v1.3": {
    inputPer1MTokens: 0.01,
    outputPer1MTokens: 0,
    webSearchPer1kRequests: 1,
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
