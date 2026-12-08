import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { calculateTranscriptionCost } from "../integrations/transcription";
import { calculateVideoCost } from "../integrations/video";
import { calculateRealtimeCost } from "../integrations/realtime";
import { getCost } from "../integrations/ai-sdk";
import { getModelPricing, getModelPricingByModelId } from "../pricing";

const usage: LanguageModelUsage = {
  inputTokens: 100000, outputTokens: 2000, totalTokens: 102000,
  inputTokenDetails: { noCacheTokens: 80000, cacheReadTokens: 20000, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 1500, reasoningTokens: 500 },
};
const zeroUsage: LanguageModelUsage = {
  inputTokens: 0, outputTokens: 0, totalTokens: 0,
  inputTokenDetails: { noCacheTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 0, reasoningTokens: 0 },
};

describe("September 2026 model updates", () => {
  it.each([
    ["glm", "glm-5.3-flashx", 0.0336],
    ["mistral", "zai-glm-5-3", 0.1236],
    ["mistral", "labs-leanstral-1-5", 0],
    ["qwen", "qwen3.8-max-0902", 0.176],
    ["deepseek", "deepseek-v4-pro", 0.1144],
    ["anthropic", "claude-opus-5-5", 0.364],
  ] as const)("registers %s/%s and prices cached/reasoning usage", (provider, model, total) => {
    expect(getModelPricing(provider, model)).toBeDefined();
    expect(calculateCost({ model, usage }).totalCost).toBe(total);
  });

  it("bills the DeepSeek Pro route at V4 Pro 0813 rates", () => {
    expect(getModelPricingByModelId("deepseek-v4-pro")).toMatchObject({
      inputPer1MTokens: 1.32, outputPer1MTokens: 3.96, cacheReadPer1MTokens: 0.044,
    });
  });

  it.each(["grok-voice-transcribe-1.0", "grok-voice-transcribe-2.0"])(
    "bills %s REST and streaming hours separately", (model) => {
      expect(calculateTranscriptionCost({ model, durationInSeconds: 3600 }).totalCost).toBe(0.1);
      expect(calculateTranscriptionCost({ model, durationInSeconds: 3600, mode: "streaming" }).totalCost).toBe(0.2);
      expect(calculateTranscriptionCost({ model, durationInSeconds: 90 }).totalCost).toBe(0.0025);
    },
  );

  it.each([
    ["gemini-3.5-transcribe", 0.003, 0.0021, 0.0051],
    ["gemini-3.5-transcribe-live", 0.00525, 0.003675, 0.008925],
  ] as const)("bills %s from actual audio/text tokens", (model, audioInputCost, outputCost, totalCost) => {
    expect(calculateTranscriptionCost({ model, audioTokens: 1500, textTokens: 175 }))
      .toMatchObject({ audioInputCost, outputCost, totalCost });
  });

  it("prices both audio directions for Gemini translation", () => {
    expect(calculateRealtimeCost({ model: "gemini-3.5-live-translate-preview",
      usage: { inputAudioTokens: 1500, outputAudioTokens: 1500 } }))
      .toMatchObject({ audioInputCost: 0.00525, audioOutputCost: 0.0315, totalCost: 0.03675 });
  });

  // gemini-omni-1.1-flash has billed at 1.2's $12/1M video rate since 2026-12-03.
  it.each([
    ["gemini-omni-1.1-flash", 0.69504, 0.70554],
    ["gemini-omni-flash-preview", 1.0136, 1.0241],
  ] as const)(
    "splits video and text output without double billing for %s", (model, videoCost, totalCost) => {
      const videoUsage: LanguageModelUsage = {
        ...zeroUsage, inputTokens: 1000, outputTokens: 58920, totalTokens: 59920,
        inputTokenDetails: { noCacheTokens: 1000, cacheReadTokens: 0, cacheWriteTokens: 0 },
        outputTokenDetails: { textTokens: 58420, reasoningTokens: 500 },
      };
      expect(getCost(model, videoUsage, { videoOutputTokens: 57920 })).toMatchObject({
        inputCost: 0.0015, outputCost: 0.0045, reasoningCost: 0.0045,
        videoGenerationCost: videoCost, totalCost,
      });
      expect(calculateVideoCost({ model, seconds: 10 }).totalCost).toBe(videoCost);
      expect(getCost(model, videoUsage, { videoOutputTokens: -10 }).videoGenerationCost).toBe(0);
    },
  );

  it.each([
    [undefined, 0.04], ["low-1.5K", 0.05], ["low-2K", 0.06],
    ["medium-1K", 0.06], ["medium-1.5K", 0.07], ["medium-2K", 0.08],
  ])("prices Imagine 2.0 at %s quality/resolution", (imageSize, expected) => {
    expect(calculateCost({ model: "grok-imagine-image-2.0", usage: zeroUsage,
      imageGenerations: 1, imageSize }).imageGenerationCost).toBe(expected);
  });

  it("bills image edits for reference images and generated images", () => {
    expect(getCost("grok-imagine-image-2.0", zeroUsage, {
      imageInputs: 3, imageGenerations: 2, imageSize: "medium-2K",
    })).toMatchObject({ imageInputCost: 0.03, imageGenerationCost: 0.16, totalCost: 0.19 });
    expect(getCost("grok-imagine-image-2.0", zeroUsage, {
      imageInputs: 1, imageGenerations: 1,
    })).toMatchObject({ imageInputCost: 0.01, imageGenerationCost: 0.06, totalCost: 0.07 });
  });
});
