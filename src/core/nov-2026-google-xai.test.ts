import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { calculateVideoCost } from "../integrations/video";
import { getAllSupportedModels, getModelPricing } from "../pricing";

const usage: LanguageModelUsage = {
  inputTokens: 1000, outputTokens: 58920, totalTokens: 59920,
  inputTokenDetails: { noCacheTokens: 1000, cacheReadTokens: 0, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 58420, reasoningTokens: 500 },
};

describe("November 2026 Google/xAI model updates", () => {
  it("registers gemini-omni-1.2-flash explicitly", () => {
    expect(getModelPricing("google", "gemini-omni-1.2-flash")).toBeDefined();
    expect(getAllSupportedModels()).toContainEqual({ provider: "google", modelId: "gemini-omni-1.2-flash" });
  });

  it("bills Omni 1.2 Flash video output at $12/1M without double billing", () => {
    // input 1000*1.5/1M = 0.0015; text 0.0045; reasoning 0.0045 (as in 1.1)
    // video 57920 * 12/1M = 0.69504
    expect(calculateCost({ model: "gemini-omni-1.2-flash", usage, videoOutputTokens: 57920 })).toMatchObject({
      inputCost: 0.0015, outputCost: 0.0045, reasoningCost: 0.0045,
      videoGenerationCost: 0.69504, totalCost: 0.70554,
    });
  });

  it.each([
    "gemini-4-neon",
    "gemini-4-carbon",
    "gemini-4-hydrogen",
    "gemini-decision-1",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-flash-preview-tts-batch",
    "gemini-2.5-pro-preview-tts",
    "gemini-2.5-pro-preview-tts-batch",
  ])("registers %s explicitly", (modelId) => {
    expect(getModelPricing("google", modelId)).toBeDefined();
    expect(getAllSupportedModels()).toContainEqual({ provider: "google", modelId });
  });

  const textUsage: LanguageModelUsage = {
    inputTokens: 100_000, outputTokens: 2000, totalTokens: 102_000,
    inputTokenDetails: { noCacheTokens: 80_000, cacheReadTokens: 20_000, cacheWriteTokens: 0 },
    outputTokenDetails: { textTokens: 1500, reasoningTokens: 500 },
  };

  it("bills Gemini 4 Carbon at its doubled post-intro rate with grounding", () => {
    // Intro pricing ended 2026-11-30.
    // input 80k*4/1M = 0.32; cache 20k*0.2/1M = 0.004; text 1500*20/1M = 0.03;
    // reasoning 500*20/1M = 0.01; 2 searches * 14/1k = 0.028
    expect(calculateCost({ model: "gemini-4-carbon", usage: textUsage, webSearchRequests: 2 })).toMatchObject({
      inputCost: 0.32, cacheReadCost: 0.004, outputCost: 0.03, reasoningCost: 0.01,
      webSearchCost: 0.028, totalCost: 0.392,
    });
  });

  it("bills Gemini 4 Hydrogen at $1.50 / $7.50", () => {
    // input 80k*1.5/1M = 0.12; cache 20k*0.075/1M = 0.0015; text 1500*7.5/1M = 0.01125;
    // reasoning 500*7.5/1M = 0.00375
    expect(calculateCost({ model: "gemini-4-hydrogen", usage: textUsage })).toMatchObject({
      inputCost: 0.12, cacheReadCost: 0.0015, outputCost: 0.01125, reasoningCost: 0.00375,
      totalCost: 0.1365,
    });
  });

  it("bills Gemini 4 Neon at $3 / $15 with grounding", () => {
    // input 80k*3/1M = 0.24; cache 20k*0.15/1M = 0.003; text 1500*15/1M = 0.0225;
    // reasoning 500*15/1M = 0.0075; 1 search + 1 maps query * 14/1k = 0.028
    expect(calculateCost({
      model: "gemini-4-neon", usage: textUsage, webSearchRequests: 1, googleMapsRequests: 1,
    })).toMatchObject({
      inputCost: 0.24, cacheReadCost: 0.003, outputCost: 0.0225, reasoningCost: 0.0075,
      webSearchCost: 0.014, googleMapsCost: 0.014, totalCost: 0.301,
    });
  });

  it("bills Gemini Decision 1 on input only", () => {
    const decisionUsage: LanguageModelUsage = {
      inputTokens: 50_000, outputTokens: 0, totalTokens: 50_000,
      inputTokenDetails: { noCacheTokens: 50_000, cacheReadTokens: 0, cacheWriteTokens: 0 },
      outputTokenDetails: { textTokens: 0, reasoningTokens: 0 },
    };
    expect(calculateCost({ model: "gemini-decision-1", usage: decisionUsage })).toMatchObject({
      inputCost: 0.005, outputCost: 0, totalCost: 0.005,
    });
  });

  it("bills per-second video for 1.2 and for 1.1, which routes to 1.2", () => {
    expect(calculateVideoCost({ model: "gemini-omni-1.2-flash", seconds: 10 }).totalCost).toBe(0.69504);
    expect(calculateVideoCost({ model: "gemini-omni-1.1-flash", seconds: 10 }).totalCost).toBe(0.69504);
  });
});
