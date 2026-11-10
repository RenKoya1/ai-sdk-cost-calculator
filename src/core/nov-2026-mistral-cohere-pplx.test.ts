import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { calculateSpeechCost } from "../integrations/speech";
import { calculateTranscriptionCost } from "../integrations/transcription";
import { getAllSupportedModels, getModelPricing } from "../pricing";

const usage: LanguageModelUsage = {
  inputTokens: 100_000, outputTokens: 10_000, totalTokens: 110_000,
  inputTokenDetails: { noCacheTokens: 80_000, cacheReadTokens: 20_000, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 10_000, reasoningTokens: 0 },
};

describe("November 2026 Mistral updates", () => {
  it.each([
    ["mistral", "mistral-large-4"],
    ["mistral", "mistral-large-4-0"],
    ["mistral", "deepseek-v4-flash-1017"],
    ["mistral", "deepseek-v4-1-flash-1017"],
    ["mistral", "voxtral-mini-tts-3-0"],
    ["mistral", "voxtral-mini-transcribe-3-0"],
    ["mistral", "voxtral-small-transcribe-3-0"],
    ["mistral", "voxtral-mini-transcribe-realtime-3-0"],
  ])("registers %s/%s", (provider, modelId) => {
    expect(getModelPricing(provider, modelId)).toBeDefined();
    expect(getAllSupportedModels()).toContainEqual({ provider, modelId });
  });

  it("bills Mistral Large 4 at $0.7/$0.07/$2.1", () => {
    // 80K*0.7 + 20K*0.07 + 10K*2.1 = 0.056 + 0.0014 + 0.021
    expect(calculateCost({ model: "mistral-large-4-0", usage })).toMatchObject({
      inputCost: 0.056, cacheReadCost: 0.0014, outputCost: 0.021, totalCost: 0.0784,
    });
  });

  it("bills DeepSeek V4.1 Flash 1017 on Mistral", () => {
    // 80K*0.3 + 20K*0.007 + 10K*1.2 = 0.024 + 0.00014 + 0.012
    expect(calculateCost({ model: "deepseek-v4-1-flash-1017", usage })).toMatchObject({
      inputCost: 0.024, cacheReadCost: 0.00014, outputCost: 0.012, totalCost: 0.03614,
    });
  });

  it("keeps Large 3 and latest alias at previous rates", () => {
    expect(getModelPricing("mistral", "mistral-large-2512")).toMatchObject({ inputPer1MTokens: 0.5, outputPer1MTokens: 1.5 });
    expect(getModelPricing("mistral", "mistral-large-latest")).toMatchObject({ inputPer1MTokens: 0.5, outputPer1MTokens: 1.5 });
  });

  it("bills Voxtral 3 speech and transcription", () => {
    // 100,000 chars * $13/1M = $1.30
    expect(calculateSpeechCost({ model: "voxtral-mini-tts-3-0", characters: 100_000 }).totalCost).toBeCloseTo(1.3, 10);
    // 10 min * rate
    expect(calculateTranscriptionCost({ model: "voxtral-mini-transcribe-3-0", minutes: 10 }).totalCost).toBeCloseTo(0.035, 10);
    expect(calculateTranscriptionCost({ model: "voxtral-small-transcribe-3-0", minutes: 10 }).totalCost).toBeCloseTo(0.04, 10);
    expect(calculateTranscriptionCost({ model: "voxtral-mini-transcribe-realtime-3-0", minutes: 10 }).totalCost).toBeCloseTo(0.08, 10);
  });
});
