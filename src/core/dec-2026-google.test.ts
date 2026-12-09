import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { calculateVideoCost } from "../integrations/video";
import { calculateRealtimeCost } from "../integrations/realtime";
import { getModelPricing, googlePricing } from "../pricing";

const zeroUsage: LanguageModelUsage = {
  inputTokens: 0, outputTokens: 0, totalTokens: 0,
  inputTokenDetails: { noCacheTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 0, reasoningTokens: 0 },
};

// 250k input (50k cache read), 2k output (500 reasoning)
const longUsage: LanguageModelUsage = {
  inputTokens: 250_000, outputTokens: 2000, totalTokens: 252_000,
  inputTokenDetails: { noCacheTokens: 200_000, cacheReadTokens: 50_000, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 1500, reasoningTokens: 500 },
};

describe("December 2026 Google model updates", () => {
  it.each(["genie-4", "gemini-4-live", "gemini-4-live-translate", "gemini-nano-banana-3"])(
    "registers %s explicitly",
    (modelId) => {
      expect(getModelPricing("google", modelId)).toBeDefined();
    },
  );

  // Token rates follow the reroute target; grounding keeps the 2.5 per-prompt
  // fees because Google has not published post-reroute grounding billing.
  const tokenRates = ({ webSearchPer1kRequests, googleMapsPer1kRequests, ...rest }:
    (typeof googlePricing)[string]) => rest;

  it("bills gemini-2.5-pro at gemini-3.8-flash token rates after the 2026-12-01 reroute", () => {
    expect(tokenRates(googlePricing["gemini-2.5-pro"])).toEqual(tokenRates(googlePricing["gemini-3.8-flash"]));
    // No >200K tier any more: input 200k*0.75 + cache 50k*0.075 + text 1500*3.75
    // + reasoning 500*3.75; 1 grounded prompt * 35/1k
    expect(calculateCost({ model: "gemini-2.5-pro", usage: longUsage, webSearchRequests: 1 })).toMatchObject({
      isLongContext: false, inputCost: 0.15, cacheReadCost: 0.00375,
      outputCost: 0.005625, reasoningCost: 0.001875, webSearchCost: 0.035,
    });
  });

  it("bills gemini-2.5-flash at gemini-3.5-flash-lite token rates after the 2026-12-01 reroute", () => {
    expect(tokenRates(googlePricing["gemini-2.5-flash"])).toEqual(tokenRates(googlePricing["gemini-3.5-flash-lite"]));
    expect(googlePricing["gemini-2.5-flash"]).toMatchObject({ webSearchPer1kRequests: 35, googleMapsPer1kRequests: 25 });
  });

  it("bills Genie 4 video at 5,760 tokens/second and $17.50/1M", () => {
    expect(calculateVideoCost({ model: "genie-4", seconds: 10 }).totalCost).toBeCloseTo(1.008, 9);
  });

  it("bills Gemini 4 Live like Gemini 3.8 Live", () => {
    expect(googlePricing["gemini-4-live"]).toEqual(googlePricing["gemini-3.8-live"]);
    expect(calculateRealtimeCost({ model: "gemini-4-live",
      usage: { inputAudioTokens: 1500, outputAudioTokens: 1500 } }))
      .toMatchObject({ audioInputCost: 0.0045, audioOutputCost: 0.018, totalCost: 0.0225 });
  });

  it("bills Gemini 4 Live Translate like the 3.5 preview", () => {
    expect(calculateRealtimeCost({ model: "gemini-4-live-translate",
      usage: { inputAudioTokens: 1500, outputAudioTokens: 1500 } }))
      .toMatchObject({ audioInputCost: 0.00525, audioOutputCost: 0.0315, totalCost: 0.03675 });
  });

  it.each([
    [undefined, 0.0336], ["1K", 0.0336], ["2K", 0.0504], ["4K", 0.1134], ["8K", 0.3402],
  ] as const)("bills Nano Banana 3 per image at size %s", (imageSize, price) => {
    const r = calculateCost({ model: "gemini-nano-banana-3", usage: zeroUsage, imageGenerations: 2, imageSize });
    expect(r.imageGenerationCost).toBeCloseTo(2 * price, 9);
  });
});
