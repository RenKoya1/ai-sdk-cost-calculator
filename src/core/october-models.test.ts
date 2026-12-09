import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { calculateSpeechCost } from "../integrations/speech";
import { calculateTranscriptionCost } from "../integrations/transcription";
import { calculateRealtimeCost } from "../integrations/realtime";
import { getAllSupportedModels, getModelPricing } from "../pricing";

const usage: LanguageModelUsage = {
  inputTokens: 100_000, outputTokens: 2000, totalTokens: 102_000,
  inputTokenDetails: { noCacheTokens: 80_000, cacheReadTokens: 20_000, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 1500, reasoningTokens: 500 },
};

describe("October 2026 model updates", () => {
  it.each([
    ["openai", "gpt-6.1-sol"],
    ["openai", "gpt-6.1-terra"],
    ["openai", "gpt-5.5-cyber"],
    ["openai", "gpt-rosalind-research"],
    ["openai", "gpt-rosalind-discovery"],
    ["anthropic", "claude-sonnet-5-5"],
    ["anthropic", "claude-opus-5-5"],
    ["anthropic", "claude-haiku-5-5"],
    ["google", "gemini-4-argon"],
    ["google", "gemini-nano-banana-2.1"],
    ["google", "gemini-3.8-flash-tts"],
    ["google", "gemini-3.8-flash-tts-batch"],
    ["google", "gemini-3.8-flash-lite-tts"],
    ["google", "gemini-3.8-flash-lite-tts-batch"],
    ["qwen", "qwen3.8-2.4t-a95b"],
    ["qwen", "qwen3.8-27b"],
    ["qwen", "qwen3.8-omni-flash"],
    ["qwen", "qwen3.8-omni-flash-realtime"],
    ["qwen", "qwen-audio-3.1-realtime-plus"],
    ["qwen", "qwen-audio-3.1-asr-flash"],
    ["qwen", "qwen-audio-3.1-asr-flash-filetrans"],
    ["qwen", "qwen-audio-3.1-asr-flash-message"],
    ["qwen", "qwen-audio-3.1-asr-flash-streaming"],
    ["qwen", "decision-model-preview"],
    ["moonshot", "kimi-k3.1-pro"],
    ["moonshot", "kimi-k3.1-pro-highspeed"],
    ["mistral", "mistral-large-4"],
    ["mistral", "mistral-large-4-0"],
    ["mistral", "mistral-medium-3-5"],
    ["mistral", "zai-glm-5-3-flash"],
    ["groq", "qwen/qwen3.8-27b"],
    ["groq", "openai/gpt-oss-safeguard-20b"],
    ["cerebras", "qwen-3.8-27b"],
    ["fireworks", "accounts/fireworks/models/kimi-k3"],
    ["fireworks", "accounts/fireworks/models/deepseek-v4p1-flash"],
    ["fireworks", "accounts/fireworks/models/deepseek-v4p1-flash-1017"],
    ["fireworks", "accounts/fireworks/models/glm-5p3"],
    ["fireworks", "accounts/fireworks/models/glm-5p3-flash"],
    ["fireworks", "accounts/fireworks/models/qwen3p8-max"],
    ["fireworks", "accounts/fireworks/models/minimax-m3"],
    ["together", "moonshotai/Kimi-K3"],
    ["together", "deepseek-ai/DeepSeek-V4-Pro-0813"],
    ["together", "deepseek-ai/DeepSeek-V4.1-Flash"],
    ["together", "deepseek-ai/DeepSeek-V4.1-Flash-1017"],
    ["together", "zai-org/GLM-5.3"],
    ["together", "zai-org/GLM-5.3-Flash"],
  ])("registers %s/%s without relying on suffix normalization", (provider, modelId) => {
    expect(getModelPricing(provider, modelId)).toBeDefined();
    expect(getAllSupportedModels()).toContainEqual({ provider, modelId });
  });

  it.each([
    ["claude-sonnet-5-5", 1.77, 0.001, 0.0125, 0.015, 0.005, 1.8235],
    ["claude-opus-5-5", 3.54, 0.002, 0.025, 0.03, 0.01, 3.627],
  ] as const)("bills %s caches, reasoning, and searches at standard rates for 900K input", (
    model, inputCost, cacheReadCost, cacheWriteCost, outputCost, reasoningCost, totalCost,
  ) => {
    expect(calculateCost({ model, webSearchRequests: 2, usage: {
      ...usage, inputTokens: 900_000, totalTokens: 902_000,
      inputTokenDetails: { noCacheTokens: 885_000, cacheReadTokens: 10_000, cacheWriteTokens: 5000 },
    } })).toMatchObject({
      isLongContext: false, inputCost, cacheReadCost, cacheWriteCost,
      outputCost, reasoningCost, webSearchCost: 0.02, totalCost,
    });
  });

  it("bills GPT-6.1 Terra at standard rates up to 272K", () => {
    expect(calculateCost({ model: "gpt-6.1-terra", usage })).toMatchObject({
      isLongContext: false, inputCost: 0.08, cacheReadCost: 0.001,
      outputCost: 0.0075, reasoningCost: 0.0025, totalCost: 0.091,
    });
  });

  it("bills GPT-6.1 Terra requests over 272K at long-context rates", () => {
    expect(calculateCost({ model: "gpt-6.1-terra", webSearchRequests: 2, usage: {
      ...usage, inputTokens: 300_000, totalTokens: 302_000,
      inputTokenDetails: { noCacheTokens: 285_000, cacheReadTokens: 10_000, cacheWriteTokens: 5000 },
    } })).toMatchObject({
      isLongContext: true, inputCost: 0.57, cacheReadCost: 0.001, cacheWriteCost: 0.0125,
      outputCost: 0.01125, reasoningCost: 0.00375, webSearchCost: 0.02, totalCost: 0.6185,
    });
  });

  it.each([
    ["gpt-5.5-cyber", 1, 0.025, 0.1125, 0.0375, 1.175],
    ["gpt-rosalind-research", 0.4, 0.01, 0.0375, 0.0125, 0.46],
    ["gpt-rosalind-discovery", 0.4, 0.01, 0.0375, 0.0125, 0.46],
  ] as const)("bills gated OpenAI model %s at its published rates", (
    model, inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
  ) => {
    expect(calculateCost({ model, usage })).toMatchObject({
      inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
    });
  });

  it("bills Claude Haiku 5.5 prompts up to 100K at standard rates", () => {
    expect(calculateCost({ model: "claude-haiku-5-5", usage })).toMatchObject({
      isLongContext: false, inputCost: 0.008, cacheReadCost: 0.0002,
      outputCost: 0.00075, reasoningCost: 0.00025, totalCost: 0.0092,
    });
  });

  it("bills Claude Haiku 5.5 prompts over 100K at long-context rates", () => {
    expect(calculateCost({ model: "claude-haiku-5-5", webSearchRequests: 2, usage: {
      ...usage, inputTokens: 200_000, totalTokens: 202_000,
      inputTokenDetails: { noCacheTokens: 185_000, cacheReadTokens: 10_000, cacheWriteTokens: 5000 },
    } })).toMatchObject({
      isLongContext: true, inputCost: 0.0925, cacheReadCost: 0.0005, cacheWriteCost: 0.003125,
      outputCost: 0.00375, reasoningCost: 0.00125, webSearchCost: 0.02, totalCost: 0.121125,
    });
  });

  it("bills Gemini 4 Argon at one post-intro rate across its 1M window", () => {
    expect(calculateCost({ model: "gemini-4-argon", webSearchRequests: 2, usage: {
      ...usage, inputTokens: 900_000, totalTokens: 902_000,
      inputTokenDetails: { noCacheTokens: 890_000, cacheReadTokens: 10_000, cacheWriteTokens: 0 },
    } })).toMatchObject({
      isLongContext: false, inputCost: 3.56, cacheReadCost: 0.002,
      outputCost: 0.03, reasoningCost: 0.01, webSearchCost: 0.028, totalCost: 3.63,
    });
  });

  it.each([
    ["gemini-3.6-flash", 0.06, 0.0015, 0.005625, 0.001875, 0.069],
    ["gemini-robotics-er-2-preview", 0.08, 0.002, 0.0075, 0.0025, 0.092],
  ] as const)("bills %s at its intro rates through 2026", (
    model, inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
  ) => {
    expect(calculateCost({ model, usage })).toMatchObject({
      inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
    });
  });

  it.each([
    ["1K", 0.0336],
    ["2K", 0.0504],
    ["4K", 0.1134],
  ] as const)("prices a Nano Banana 2.1 %s image", (imageSize, expected) => {
    expect(calculateCost({ model: "gemini-nano-banana-2.1", usage: {
      inputTokens: 0, outputTokens: 0, totalTokens: 0,
      inputTokenDetails: { noCacheTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
      outputTokenDetails: { textTokens: 0, reasoningTokens: 0 },
    }, imageGenerations: 1, imageSize }).imageGenerationCost).toBe(expected);
  });

  it.each([
    ["gemini-3.8-flash-tts", 0.0005, 0.00225, 0.00275],
    ["gemini-3.8-flash-lite-tts", 0.0005, 0.0015, 0.002],
    ["gemini-3.8-flash-tts-batch", 0.00025, 0.001125, 0.001375],
    ["gemini-3.8-flash-lite-tts-batch", 0.00025, 0.00075, 0.001],
  ] as const)("bills text input and 10 seconds of audio for %s", (
    model, inputCost, audioOutputCost, totalCost,
  ) => {
    expect(calculateSpeechCost({ model, textTokens: 1000, audioTokens: 250 }))
      .toMatchObject({ inputCost, audioOutputCost, outputCost: 0, totalCost });
  });

  it("bills TTS cache reads/storage and audio output without double billing", () => {
    expect(calculateCost({ model: "gemini-3.8-flash-tts", usage: {
      inputTokens: 2000, outputTokens: 250, totalTokens: 2250,
      inputTokenDetails: { noCacheTokens: 1000, cacheReadTokens: 1000, cacheWriteTokens: 0 },
      outputTokenDetails: { textTokens: 250, reasoningTokens: 0 },
    }, audioOutputTokens: 250, cacheStorageTokenHours: 1_000_000 })).toMatchObject({
      inputCost: 0.0005, cacheReadCost: 0.000125, cacheStorageCost: 0.5,
      outputCost: 0, audioOutputCost: 0.00225, totalCost: 0.502875,
    });
  });

  it("uses the Omni Flash fixed cache rate rather than the text-only Flash rate", () => {
    expect(calculateCost({ model: "qwen3.8-omni-flash", usage })).toMatchObject({
      inputCost: 0.012, cacheReadCost: 0.00032,
      outputCost: 0.000705, reasoningCost: 0.000235, totalCost: 0.01326,
    });
  });

  it("bills Qwen3.8 open weights across their 1M context at standard rates", () => {
    const longUsage: LanguageModelUsage = {
      ...usage, inputTokens: 900_000, totalTokens: 902_000,
      inputTokenDetails: { noCacheTokens: 900_000, cacheReadTokens: 0, cacheWriteTokens: 0 },
    };
    expect(calculateCost({ model: "qwen3.8-2.4t-a95b", usage: longUsage }))
      .toMatchObject({ isLongContext: false, inputCost: 1.8, totalCost: 1.812 });
    expect(calculateCost({ model: "qwen3.8-27b", usage: {
      ...longUsage,
      inputTokenDetails: { noCacheTokens: 885_000, cacheReadTokens: 10_000, cacheWriteTokens: 5000 },
    } })).toMatchObject({
      isLongContext: false, inputCost: 0.4425, cacheReadCost: 0.0005,
      cacheWriteCost: 0.003125, totalCost: 0.452125,
    });
  });

  it("bills both text and audio output on Qwen Omni Realtime", () => {
    expect(calculateRealtimeCost({ model: "qwen3.8-omni-flash-realtime", usage: {
      inputTextTokens: 1000, inputAudioTokens: 2000, inputImageTokens: 3000,
      inputVideoTokens: 4000, outputTextTokens: 500, outputAudioTokens: 600,
    } })).toMatchObject({
      inputCost: 0.00023, audioInputCost: 0.00186, imageInputCost: 0.00069,
      videoInputCost: 0.00092, outputCost: 0.00035,
      audioOutputCost: 0.001122, totalCost: 0.005172,
    });
  });

  it("bills Qwen Audio 3.1 voice chat from separate text and audio usage", () => {
    expect(calculateRealtimeCost({ model: "qwen-audio-3.1-realtime-plus", usage: {
      inputTextTokens: 1000, inputAudioTokens: 2000,
      outputTextTokens: 500, outputAudioTokens: 600,
    } })).toMatchObject({
      inputCost: 0.0008, audioInputCost: 0.0128, outputCost: 0.0032,
      audioOutputCost: 0.0144, totalCost: 0.0312,
    });
  });

  it.each([
    ["qwen-audio-3.1-asr-flash", 0.000225, 0.000082, 0.000307],
    ["qwen-audio-3.1-asr-flash-filetrans", 0.000225, 0.000082, 0.000307],
    ["qwen-audio-3.1-asr-flash-message", 0.001395, 0.000123, 0.001518],
    ["qwen-audio-3.1-asr-flash-streaming", 0.001395, 0.000123, 0.001518],
  ] as const)("bills %s from actual audio and text tokens", (
    model, audioInputCost, outputCost, totalCost,
  ) => {
    expect(calculateTranscriptionCost({ model, audioTokens: 1500, textTokens: 175 }))
      .toMatchObject({ audioInputCost, outputCost, totalCost });
  });

  it.each([
    ["fireworks", "accounts/fireworks/models/kimi-k3", 0.24, 0.006, 0.0225, 0.0075, 0.276],
    ["together", "moonshotai/Kimi-K3", 0.24, 0.006, 0.0225, 0.0075, 0.276],
    ["fireworks", "accounts/fireworks/models/gpt-oss-120b", 0.012, 0.0003, 0.0009, 0.0003, 0.0135],
    ["cerebras", "qwen-3.8-27b", 0.0792, 0.0198, 0.002235, 0.000745, 0.10198],
  ] as const)("bills %s/%s at its published serverless rates", (
    _provider, modelId, inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
  ) => {
    expect(calculateCost({ model: modelId, usage })).toMatchObject({
      inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
    });
  });

  it.each([
    ["kimi-k3.1-pro", 0.16, 0.004, 0.01, 0.015, 0.005, 0.194],
    ["kimi-k3.1-pro-highspeed", 0.32, 0.004, 0.02, 0.03, 0.01, 0.384],
    ["kimi-k3", 0.24, 0.006, 0.015, 0.0225, 0.0075, 0.291],
  ] as const)("bills %s cache writes at the default 5m TTL rate", (
    model, inputCost, cacheReadCost, cacheWriteCost, outputCost, reasoningCost, totalCost,
  ) => {
    expect(calculateCost({ model, usage: {
      ...usage,
      inputTokenDetails: { noCacheTokens: 80_000, cacheReadTokens: 20_000, cacheWriteTokens: 5000 },
    } })).toMatchObject({
      inputCost, cacheReadCost, cacheWriteCost, outputCost, reasoningCost, totalCost,
    });
  });

  it.each([
    ["mistral-large-4", 0.056, 0.0014, 0.00315, 0.00105, 0.0616],
    ["mistral-medium-3", 0.12, 0.003, 0.01125, 0.00375, 0.138],
    ["zai-glm-5-3-flash", 0.012, 0.0006, 0.00075, 0.00025, 0.0136],
  ] as const)("bills Mistral-hosted %s at its published rates", (
    model, inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
  ) => {
    expect(calculateCost({ model, usage })).toMatchObject({
      inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
    });
  });

  it("bills qwen-max at its International list price", () => {
    expect(calculateCost({ model: "qwen-max", usage })).toMatchObject({
      inputCost: 0.128, cacheReadCost: 0.0064, outputCost: 0.0096,
      reasoningCost: 0.0032, totalCost: 0.1472,
    });
  });

  it("bills Sonar Deep Research reasoning at $3/1M", () => {
    expect(calculateCost({ model: "sonar-deep-research", usage }))
      .toMatchObject({ outputCost: 0.012, reasoningCost: 0.0015 });
  });

  it("keeps the decision model free during its preview", () => {
    expect(calculateCost({ model: "decision-model-preview", usage }).totalCost).toBe(0);
  });
});
