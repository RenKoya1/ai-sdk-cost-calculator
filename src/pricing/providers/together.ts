import type { ProviderPricing } from "../types";

// Source: https://docs.together.ai/docs/serverless-models, https://www.together.ai/pricing (2026-12-09)
// Most pre-Oct 2026 entries have left the serverless catalog and are kept for
// historical usage. DeepSeek-V4-Pro-0813 and gpt-oss-120b leave serverless on
// 2026-12-09 and Beam 1.0 on 2026-12-18. The US-only endpoint
// (us-api.together.ai) costs 25% more and is not modeled.
export const togetherPricing: ProviderPricing = {
  // Llama 4
  "meta-llama/Llama-4-Maverick-17B-128E-Instruct-FP8": {
    inputPer1MTokens: 0.27,
    outputPer1MTokens: 0.85,
  },
  "meta-llama/Llama-4-Scout-17B-16E-Instruct": {
    inputPer1MTokens: 0.18,
    outputPer1MTokens: 0.59,
  },
  // Llama 3.x — AI SDK uses "Meta-Llama" prefix; bare form retained for API parity
  "meta-llama/Meta-Llama-3.3-70B-Instruct-Turbo": {
    inputPer1MTokens: 0.88,
    outputPer1MTokens: 0.88,
  },
  "meta-llama/Llama-3.3-70B-Instruct-Turbo": {
    inputPer1MTokens: 0.88,
    outputPer1MTokens: 0.88,
  },
  "meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo": {
    inputPer1MTokens: 3.5,
    outputPer1MTokens: 3.5,
  },
  // DeepSeek
  "deepseek-ai/DeepSeek-V4-Pro-0813": {
    inputPer1MTokens: 1.32,
    outputPer1MTokens: 3.96,
    cacheReadPer1MTokens: 0.13,
  },
  "deepseek-ai/DeepSeek-V4.1-Flash": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1017": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.006,
  },
  "deepseek-ai/DeepSeek-V3": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 1.7,
  },
  "deepseek-ai/DeepSeek-V3.1": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 1.7,
  },
  "deepseek-ai/DeepSeek-V4-Pro": {
    inputPer1MTokens: 2.1,
    outputPer1MTokens: 4.4,
  },
  "deepseek-ai/DeepSeek-R1-0528": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 7,
    reasoningPer1MTokens: 7,
  },
  // Mistral
  "mistralai/Mixtral-8x22B-Instruct-v0.1": {
    inputPer1MTokens: 1.2,
    outputPer1MTokens: 1.2,
  },
  // Qwen
  "Qwen/Qwen2.5-72B-Instruct-Turbo": {
    inputPer1MTokens: 1.2,
    outputPer1MTokens: 1.2,
  },
  "Qwen/Qwen2.5-7B-Instruct-Turbo": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 0.3,
  },
  "Qwen/Qwen3-Coder-480B-A35B-Instruct": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 2,
  },
  // GPT-OSS
  "openai/gpt-oss-120b": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.6,
  },
  "openai/gpt-oss-20b": {
    inputPer1MTokens: 0.05,
    outputPer1MTokens: 0.2,
  },
  // Kimi
  "moonshotai/Kimi-K3.1-Pro": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 10,
    cacheReadPer1MTokens: 0.2,
  },
  "moonshotai/Kimi-K3": {
    inputPer1MTokens: 3,
    outputPer1MTokens: 15,
    cacheReadPer1MTokens: 0.3,
  },
  "moonshotai/Kimi-K2.6": {
    inputPer1MTokens: 1.2,
    outputPer1MTokens: 4.5,
  },
  "moonshotai/Kimi-K2.5": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 2.8,
  },
  // GLM
  "zai-org/GLM-5.2": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.26,
  },
  "zai-org/GLM-5.3": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
    cacheReadPer1MTokens: 0.26,
  },
  "zai-org/GLM-5.3-Flash": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.03,
  },
  "zai-org/GLM-5.1": {
    inputPer1MTokens: 1.4,
    outputPer1MTokens: 4.4,
  },
  "zai-org/GLM-5": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 3.2,
  },
  // Late Nov / Dec 2026 additions (verified 2026-12-09)
  "elorian-labs/glimpse-1.0": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 3,
    cacheReadPer1MTokens: 0.06,
  },
  "thinkingmachines/Inkling-2-Small": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1,
    cacheReadPer1MTokens: 0.03,
  },
  // Passthrough at the Model Studio list price; streaming only, unavailable
  // with zero data retention.
  "Qwen/Qwen4-Max": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 4.5,
    cacheReadPer1MTokens: 0.075,
  },
  "tencent/Hy4": {
    inputPer1MTokens: 0.834,
    outputPer1MTokens: 2.501,
    cacheReadPer1MTokens: 0.042,
  },
  "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 2.4,
    cacheReadPer1MTokens: 0.012,
  },
  "stepfun-ai/Step-5": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 2.7,
    cacheReadPer1MTokens: 0.1,
  },
  // Meta Muse (Nov 2026)
  "meta-models/Muse-Spark-Open-816B-A42B": {
    inputPer1MTokens: 1.25,
    outputPer1MTokens: 4.25,
    cacheReadPer1MTokens: 0.15,
  },
  "meta-models/Muse-Glimmer-30B": {
    inputPer1MTokens: 0.35,
    outputPer1MTokens: 1.5,
    cacheReadPer1MTokens: 0.04,
  },
  // Qwen (hosted)
  "Qwen/Qwen3.7-Max": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 7.5,
    cacheReadPer1MTokens: 0.5,
  },
  "Qwen/Qwen3.7-Plus": {
    inputPer1MTokens: 0.32,
    outputPer1MTokens: 1.28,
  },
  "Qwen/Qwen3.6-Plus": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 3,
  },
  "Qwen/Qwen3.8-Flash": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.47,
  },
  "Qwen/Qwen3.5-9B": {
    inputPer1MTokens: 0.17,
    outputPer1MTokens: 0.25,
  },
  // NVIDIA, Ricursive, Reflection
  "nvidia/NVIDIA-Nemotron-3.5-Super-VL": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.5,
    cacheReadPer1MTokens: 0.02,
  },
  "ricursive-ai/Ripple-65B-Preview": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 0.6,
    cacheReadPer1MTokens: 0.02,
  },
  "reflection/Beam-1.0-501B-A23B": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 1.2,
    cacheReadPer1MTokens: 0.04,
  },
  // MiniMax
  "MiniMaxAI/MiniMax-M3.1-Flash": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.6,
    cacheReadPer1MTokens: 0.015,
  },
  "MiniMaxAI/MiniMax-M2.7": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.2,
  },
};
