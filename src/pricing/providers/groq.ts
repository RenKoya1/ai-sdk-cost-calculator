import type { ProviderPricing } from "../types";

// Sources: https://console.groq.com/docs/models (2026-12-09; groq.com/pricing
// now redirects to the homepage),
// https://ai-sdk.dev/providers/ai-sdk-providers/groq (Aug 2026)
// Prompt caching now covers the three GPT-OSS models only. Their cache rates
// come from the model pages ($0.17 / $0.09), not the caching page's "50%".
// The AI SDK's provider-executed browser search is currently free during beta
// and is supported only by the two GPT-OSS models below.
export const groqPricing: ProviderPricing = {
  // OpenAI GPT-OSS via Groq. Repriced around 2026-12-01 (was $0.075 / $0.30
  // for 20B and $0.15 / $0.60 for 120B); verified 2026-12-09.
  "openai/gpt-oss-20b": {
    inputPer1MTokens: 0.17,
    outputPer1MTokens: 0.36,
    cacheReadPer1MTokens: 0.09,
    webSearchPer1kRequests: 0,
  },
  "openai/gpt-oss-120b": {
    inputPer1MTokens: 0.33,
    outputPer1MTokens: 0.71,
    cacheReadPer1MTokens: 0.17,
    webSearchPer1kRequests: 0,
  },
  // Browser search is GPT-OSS 20B/120B only.
  "openai/gpt-oss-safeguard-20b": {
    inputPer1MTokens: 0.17,
    outputPer1MTokens: 0.36,
    cacheReadPer1MTokens: 0.09,
  },
  // Qwen3.8 27B (preview; not on the prompt-caching list)
  "qwen/qwen3.8-27b": {
    inputPer1MTokens: 0.8,
    outputPer1MTokens: 4,
  },
  // Llama Prompt Guard 2 (preview, safety classifiers; no cache rate listed)
  "meta-llama/llama-prompt-guard-2-22m": {
    inputPer1MTokens: 0.03,
    outputPer1MTokens: 0.03,
  },
  "meta-llama/llama-prompt-guard-2-86m": {
    inputPer1MTokens: 0.04,
    outputPer1MTokens: 0.04,
  },
  // Llama 4
  "meta-llama/llama-4-scout-17b-16e-instruct": {
    inputPer1MTokens: 0.11,
    outputPer1MTokens: 0.34,
  },
  "meta-llama/llama-4-maverick-17b-128e-instruct": {
    inputPer1MTokens: 0.27,
    outputPer1MTokens: 0.85,
  },
  // Llama 3.x
  "llama-3.3-70b-versatile": {
    inputPer1MTokens: 0.59,
    outputPer1MTokens: 0.79,
  },
  "llama-3.1-8b-instant": {
    inputPer1MTokens: 0.05,
    outputPer1MTokens: 0.08,
  },
  // Qwen
  "qwen/qwen3-32b": {
    inputPer1MTokens: 0.29,
    outputPer1MTokens: 0.59,
  },
  // Kimi
  "moonshotai/kimi-k2-instruct-0905": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 3,
    cacheReadPer1MTokens: 0.5,
  },
  "moonshotai/kimi-k2-instruct": {
    inputPer1MTokens: 1,
    outputPer1MTokens: 3,
    cacheReadPer1MTokens: 0.5,
  },
  // DeepSeek distill
  "deepseek-r1-distill-llama-70b": {
    inputPer1MTokens: 0.75,
    outputPer1MTokens: 0.99,
    reasoningPer1MTokens: 0.99,
  },
  // Whisper transcription — billed per hour of audio (converted to per minute).
  "whisper-large-v3": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.00185, // $0.111/hour
  },
  "whisper-large-v3-turbo": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    transcriptionPerMinute: 0.00066667, // $0.04/hour
  },
};
