import type { ProviderPricing } from "../types";

// Source: https://mistral.ai/pricing/api, https://docs.mistral.ai (2026-12-09)
// Cached input: official "-90% on input tokens" rule → cacheRead = 10% of
// input price, applied to current-generation models on the pricing page.
// "-latest" aliases repointed 2026: medium → Medium 3.5 (2604),
// ministral → Ministral 3 family, devstral → Devstral 2.
export const mistralPricing: ProviderPricing = {
  // Verified 2026-09-22: https://docs.mistral.ai/inference/pricing
  // Mistral-hosted GLM uses Mistral's cache rate, distinct from native Z.ai.
  // GLM 5.4 on Mistral (2026-12-02, verified 2026-12-09): 1M context, 128K
  // max output. zai-glm-latest / zai-glm-5 still point to GLM 5.3. EU and
  // global regional endpoints add 10% (not modeled).
  "zai-glm-5-4": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.14,
  },
  "zai-glm-5-3": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.14,
  },
  // GLM 5.3 Flash on Mistral (2026-10-22): 1M context, 128K max output.
  "zai-glm-5-3-flash": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.03,
  },
  // DeepSeek V4.1 Flash 1017 on Mistral (released 2026-10-28), verified 2026-11-10:
  // https://docs.mistral.ai/inference/pricing. Pricing-page slug is
  // deepseek-v4-flash-1017; model page uses deepseek-v4-1-flash-1017 — both registered.
  "deepseek-v4-flash-1017": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.007,
  },
  "deepseek-v4-1-flash-1017": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.007,
  },
  // Retired 2026-09-30; kept for historical usage.
  "labs-leanstral-1-5": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    cacheReadPer1MTokens: 0,
  },
  // Mistral Large 4 (released 2026-10-06). Repriced by 2026-11-10 from
  // $1.36 / $4.18 / $0.14 to $0.70 / $2.10 / $0.07 (cache read) per
  // https://docs.mistral.ai/inference/pricing, with no promo note.
  // No official page confirms `mistral-large-latest` moved to Large 4, so it
  // stays on Large 3 rates below.
  "mistral-large-4": {
    inputPer1MTokens: 0.7,
    outputPer1MTokens: 2.1,
    cacheReadPer1MTokens: 0.07,
  },
  "mistral-large-4-0": {
    inputPer1MTokens: 0.7,
    outputPer1MTokens: 2.1,
    cacheReadPer1MTokens: 0.07,
  },
  // Mistral Large (Large 3 = 2512). Deprecated 2026-10-31, retires 2027-04-30
  // (alternative: Large 4) per https://docs.mistral.ai/getting-started/models/models_overview
  "mistral-large-latest": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 1.5,
    cacheReadPer1MTokens: 0.05,
  },
  "mistral-large-2512": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 1.5,
    cacheReadPer1MTokens: 0.05,
  },
  "mistral-large-2411": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
  },
  "mistral-large": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 1.5,
    cacheReadPer1MTokens: 0.05,
  },
  // Mistral Medium — "-latest" now points to Medium 3.5 (2604): $1.5/$7.5
  "mistral-medium-latest": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 7.5,
    cacheReadPer1MTokens: 0.15,
  },
  // Mistral Medium 3.5 (Apr 2026). `mistral-medium-3` is now an official alias.
  "mistral-medium-3-5": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 7.5,
    cacheReadPer1MTokens: 0.15,
  },
  "mistral-medium-2604": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 7.5,
    cacheReadPer1MTokens: 0.15,
  },
  "mistral-medium-2508": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 2,
  },
  "mistral-medium-2505": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 2,
  },
  "mistral-medium-3.1": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 2,
  },
  "mistral-medium-3": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 7.5,
    cacheReadPer1MTokens: 0.15,
  },
  // Mistral Small (Small 4 = 2603)
  "mistral-small-latest": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.6,
    cacheReadPer1MTokens: 0.015,
  },
  "mistral-small-2603": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.6,
    cacheReadPer1MTokens: 0.015,
  },
  "mistral-small-3.2-24b-instruct": {
    inputPer1MTokens: 0.075,
    outputPer1MTokens: 0.2,
  },
  "mistral-small-3.1-24b-instruct": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.3,
  },
  "mistral-small-24b-instruct-2501": {
    inputPer1MTokens: 0.05,
    outputPer1MTokens: 0.08,
  },
  "mistral-small": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.3,
  },
  // Ministral — "-latest" now points to Ministral 3 family (2512 rates)
  "ministral-3b-latest": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.1,
    cacheReadPer1MTokens: 0.01,
  },
  "ministral-3b-2512": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.1,
    cacheReadPer1MTokens: 0.01,
  },
  "ministral-3b": {
    inputPer1MTokens: 0.04,
    outputPer1MTokens: 0.04,
  },
  "ministral-8b-latest": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.15,
    cacheReadPer1MTokens: 0.015,
  },
  "ministral-8b-2512": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.15,
    cacheReadPer1MTokens: 0.015,
  },
  "ministral-14b-latest": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0.2,
    cacheReadPer1MTokens: 0.02,
  },
  "ministral-14b-2512": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0.2,
    cacheReadPer1MTokens: 0.02,
  },
  "ministral-8b": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.1,
  },
  // Codestral 25.08 — deprecated 2026-11-30, retires 2026-12-31 with no named
  // replacement; already removed from the pricing page.
  "codestral-latest": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.9,
    cacheReadPer1MTokens: 0.03,
  },
  "codestral-2508": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.9,
    cacheReadPer1MTokens: 0.03,
  },
  // Devstral (code agent) — official IDs now devstral-*-latest (Devstral 2)
  "devstral-medium-latest": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.04,
  },
  "devstral-medium": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 2,
    cacheReadPer1MTokens: 0.04,
  },
  "devstral-2512": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 0.9,
  },
  // Devstral Small 2: $0.07/$0.28 → $0.1/$0.3
  "devstral-small-latest": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.3,
    cacheReadPer1MTokens: 0.01,
  },
  "devstral-small": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.3,
    cacheReadPer1MTokens: 0.01,
  },
  // Pixtral / Vision (no longer on official pricing page — legacy rates)
  "pixtral-large-latest": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
  },
  "pixtral-12b": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.1,
  },
  "pixtral-12b-2409": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.1,
  },
  // Voxtral (audio)
  "voxtral-small-24b-2507": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.3,
  },
  // Voxtral TTS: $0.016 per 1k characters = $16 per 1M characters
  "voxtral-mini-tts-latest": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    speechPer1MCharacters: 16,
  },
  "voxtral-tts-2603": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    speechPer1MCharacters: 16,
  },
  // Voxtral Mini Transcribe 2: $0.003/min (batch) / $0.006/min (realtime)
  "voxtral-mini-latest": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.003,
  },
  "voxtral-mini-2602": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.003,
  },
  "voxtral-mini-transcribe-realtime-2602": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.006,
  },
  // Voxtral 3 family (Public Preview, 2026-10-20), verified 2026-11-10 at
  // https://docs.mistral.ai/inference/pricing. Cached-input rates not modeled.
  // Voxtral TTS 3: $13 per 1M characters
  "voxtral-mini-tts-3-0": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    speechPer1MCharacters: 13,
  },
  "voxtral-mini-transcribe-3-0": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.0035,
  },
  "voxtral-small-transcribe-3-0": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.004,
  },
  "voxtral-mini-transcribe-realtime-3-0": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.008,
  },
  // Magistral (reasoning) — AI SDK uses date-stamped IDs (2506, 2507)
  "magistral-small-latest": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 1.5,
    cacheReadPer1MTokens: 0.05,
    reasoningPer1MTokens: 1.5,
  },
  "magistral-small-2507": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 1.5,
    reasoningPer1MTokens: 1.5,
  },
  "magistral-small-2506": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 1.5,
    reasoningPer1MTokens: 1.5,
  },
  "magistral-medium-latest": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 5,
    cacheReadPer1MTokens: 0.2,
    reasoningPer1MTokens: 5,
  },
  "magistral-medium-2507": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 5,
    reasoningPer1MTokens: 5,
  },
  "magistral-medium-2506": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 5,
    reasoningPer1MTokens: 5,
  },
  // Open weights
  "open-mistral-nemo": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.15,
  },
  "open-mistral-7b": {
    inputPer1MTokens: 0.25,
    outputPer1MTokens: 0.25,
  },
  "open-mixtral-8x7b": {
    inputPer1MTokens: 0.7,
    outputPer1MTokens: 0.7,
  },
  "open-mixtral-8x22b": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
  },
  "mistral-nemo": {
    inputPer1MTokens: 0.02,
    outputPer1MTokens: 0.03,
  },
  "mistral-saba": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0.6,
  },
  // Embeddings (input-only; embeddings have no output tokens).
  "mistral-embed": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0,
  },
  "codestral-embed": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0,
  },
};
