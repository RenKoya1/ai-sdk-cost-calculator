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

  it("bills per-second video for 1.2 and keeps 1.1 rates", () => {
    expect(calculateVideoCost({ model: "gemini-omni-1.2-flash", seconds: 10 }).totalCost).toBe(0.69504);
    expect(calculateVideoCost({ model: "gemini-omni-1.1-flash", seconds: 10 }).totalCost).toBe(1.0136);
  });
});
