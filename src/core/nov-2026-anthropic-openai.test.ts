import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { getAllSupportedModels, getModelPricing } from "../pricing";

const usage: LanguageModelUsage = {
  inputTokens: 100_000, outputTokens: 2000, totalTokens: 102_000,
  inputTokenDetails: { noCacheTokens: 80_000, cacheReadTokens: 20_000, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 1500, reasoningTokens: 500 },
};

describe("November 2026 Anthropic/OpenAI model updates", () => {
  it.each([
    ["anthropic", "claude-fable-5-2"],
    ["anthropic", "claude-mythos-5-2"],
    ["openai", "gpt-6-cyber"],
    ["openai", "gpt-6-rosalind"],
    ["openai", "gpt-6-astra-law"],
    ["openai", "gpt-6.2-astra"],
    ["openai", "gpt-6.2-sol"],
    ["openai", "gpt-6.2-astra-law"],
    ["openai", "gpt-image-2.6-sunburst"],
    ["openai", "gpt-image-2.6-flare"],
  ])("registers %s/%s without relying on suffix normalization", (provider, modelId) => {
    expect(getModelPricing(provider, modelId)).toBeDefined();
    expect(getAllSupportedModels()).toContainEqual({ provider, modelId });
  });

  it.each([
    ["claude-fable-5-2", 8, 10],
    ["claude-mythos-5-2", 8, 10],
    ["claude-fable-5-1", 10, 12.5],
    ["claude-fable-5", 10, 12.5],
    ["gpt-6-astra", 10, 12.5],
    ["gpt-5.6-cyber", 12.5, 15.625],
    ["gpt-image-2.5-sunburst", 5, undefined],
  ] as const)("keeps %s resolving to its own rates", (model, input, cacheWrite) => {
    const provider = model.startsWith("claude") ? "anthropic" : "openai";
    const p = getModelPricing(provider, model);
    expect(p?.inputPer1MTokens).toBe(input);
    expect(p?.cacheWritePer1MTokens).toBe(cacheWrite);
  });

  it("bills Fable 5.2 caches, reasoning, and searches at standard rates for 900K input", () => {
    expect(calculateCost({ model: "claude-fable-5-2", webSearchRequests: 2, usage: {
      ...usage, inputTokens: 900_000, totalTokens: 902_000,
      inputTokenDetails: { noCacheTokens: 885_000, cacheReadTokens: 10_000, cacheWriteTokens: 5000 },
    } })).toMatchObject({
      isLongContext: false, inputCost: 7.08, cacheReadCost: 0.002, cacheWriteCost: 0.05,
      outputCost: 0.06, reasoningCost: 0.02, webSearchCost: 0.02, totalCost: 7.232,
    });
  });

  it("bills Mythos 5.2 at Fable 5.2 rates", () => {
    expect(calculateCost({ model: "claude-mythos-5-2", usage })).toMatchObject({
      inputCost: 0.64, cacheReadCost: 0.004, outputCost: 0.06, reasoningCost: 0.02, totalCost: 0.724,
    });
  });

  it.each([
    ["gpt-6-cyber", 1.6, 0.04, 0.15, 0.05, 1.84],
    // Promotional $10 / $50 since ~2026-11-18
    ["gpt-6-rosalind", 0.8, 0.02, 0.075, 0.025, 0.92],
    ["gpt-6-astra-law", 0.8, 0.02, 0.075, 0.025, 0.92],
    ["gpt-6.2-astra", 0.64, 0.008, 0.06, 0.02, 0.728],
    ["gpt-6.2-sol", 0.16, 0.002, 0.015, 0.005, 0.182],
    ["gpt-6.2-astra-law", 0.64, 0.008, 0.06, 0.02, 0.728],
  ] as const)("bills %s at its published rates", (
    model, inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
  ) => {
    expect(calculateCost({ model, usage })).toMatchObject({
      inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
    });
  });

  it("bills GPT-6 Cyber requests over 272K at long-context rates", () => {
    expect(calculateCost({ model: "gpt-6-cyber", usage: {
      ...usage, inputTokens: 300_000, totalTokens: 302_000,
      inputTokenDetails: { noCacheTokens: 290_000, cacheReadTokens: 10_000, cacheWriteTokens: 0 },
    } })).toMatchObject({
      isLongContext: true, inputCost: 11.6, cacheReadCost: 0.04,
      outputCost: 0.225, reasoningCost: 0.075, totalCost: 11.94,
    });
  });

  it.each(["gpt-6.2-astra", "gpt-6.2-astra-law"])("bills %s over 272K at long-context rates", (model) => {
    // input 290k*16/1M = 4.64; cache 10k*0.8/1M = 0.008; text 1500*60/1M = 0.09;
    // reasoning 500*60/1M = 0.03
    expect(calculateCost({ model, usage: {
      ...usage, inputTokens: 300_000, totalTokens: 302_000,
      inputTokenDetails: { noCacheTokens: 290_000, cacheReadTokens: 10_000, cacheWriteTokens: 0 },
    } })).toMatchObject({
      isLongContext: true, inputCost: 4.64, cacheReadCost: 0.008,
      outputCost: 0.09, reasoningCost: 0.03, totalCost: 4.768,
    });
  });

  it("bills GPT-6 Astra for Law over 272K at its published long-context rates", () => {
    // input 290k*20/1M = 5.8; cache 10k*2/1M = 0.02; text 1500*75/1M = 0.1125;
    // reasoning 500*75/1M = 0.0375
    expect(calculateCost({ model: "gpt-6-astra-law", usage: {
      ...usage, inputTokens: 300_000, totalTokens: 302_000,
      inputTokenDetails: { noCacheTokens: 290_000, cacheReadTokens: 10_000, cacheWriteTokens: 0 },
    } })).toMatchObject({
      isLongContext: true, inputCost: 5.8, cacheReadCost: 0.02,
      outputCost: 0.1125, reasoningCost: 0.0375, totalCost: 5.97,
    });
  });
});
