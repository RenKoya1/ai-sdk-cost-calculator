import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { getModelPricingByModelId } from "../pricing";
import { calculateCost } from "./calculator";

describe("OpenAI current model pricing", () => {
  it.each([
    ["gpt-6-astra", 272_000, false, 2.62, 0.005, 0.0625, 0.05, 0.05, 2.8975],
    ["gpt-6-astra", 272_001, true, 5.24002, 0.01, 0.125, 0.075, 0.075, 5.63502],
    ["gpt-6-sol", 272_000, false, 0.524, 0.001, 0.0125, 0.01, 0.01, 0.6675],
    ["gpt-6-sol", 272_001, true, 1.048004, 0.002, 0.025, 0.015, 0.015, 1.215004],
    ["gpt-6.1-sol", 272_000, false, 0.524, 0.0005, 0.0125, 0.01, 0.01, 0.667],
    ["gpt-6.1-sol", 272_001, true, 1.048004, 0.001, 0.025, 0.015, 0.015, 1.214004],
    ["gpt-6-luna", 272_000, false, 0.0262, 0.00005, 0.000625, 0.0005, 0.0005, 0.137875],
    ["gpt-6-luna", 272_001, true, 0.0524, 0.0001, 0.00125, 0.00075, 0.00075, 0.16525],
  ] as const)("prices %s at %i input tokens", (
    model, inputTokens, isLongContext, inputCost, cacheReadCost, cacheWriteCost,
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
    const cost = calculateCost({ model, usage, webSearchRequests: 11 });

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
