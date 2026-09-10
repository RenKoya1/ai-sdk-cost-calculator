import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { getModelPricingByModelId } from "../pricing";
import { calculateCost } from "./calculator";

describe("OpenAI current model pricing", () => {
  it.each([
    [272_000, false, 2.62, 0.005, 0.0625, 0.05, 0.05, 2.8975],
    [272_001, true, 5.24002, 0.01, 0.125, 0.075, 0.075, 5.63502],
  ] as const)("prices Astra at %i input tokens", (
    inputTokens, isLongContext, inputCost, cacheReadCost, cacheWriteCost,
    outputCost, reasoningCost, totalCost,
  ) => {
    const usage: LanguageModelUsage = {
      inputTokens,
      outputTokens: 2000,
      totalTokens: inputTokens + 2000,
      inputTokenDetails: {
        noCacheTokens: inputTokens - 10000,
        cacheReadTokens: 5000,
        cacheWriteTokens: 5000,
      },
      outputTokenDetails: { textTokens: 1000, reasoningTokens: 1000 },
    };
    const cost = calculateCost({ model: "gpt-6-astra", usage, webSearchRequests: 11 });

    expect(cost).toMatchObject({
      isLongContext, inputCost, cacheReadCost, cacheWriteCost,
      outputCost, reasoningCost, totalCost, webSearchCost: 0.11,
    });
  });

  it.each([
    ["gpt-daybreak-blue-latest", "gpt-5.6-sol"],
    ["gpt-daybreak-red-latest", "gpt-5.6-cyber"],
  ])("resolves %s to its published pricing", (alias, model) => {
    expect(getModelPricingByModelId(alias)).toEqual(getModelPricingByModelId(model));
    expect(getModelPricingByModelId(alias.slice(4))).toEqual(getModelPricingByModelId(model));
  });
});
