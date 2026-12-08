import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { getModelPricing, getAllSupportedModels } from "../pricing";
import { getCost, withCost } from "../integrations/ai-sdk";
import { createTracker } from "../tracking/tracker";

const usage = (inputTokens = 0): LanguageModelUsage => ({
  inputTokens,
  outputTokens: 2000,
  totalTokens: inputTokens + 2000,
  inputTokenDetails: {
    noCacheTokens: Math.max(0, inputTokens - 10000),
    cacheReadTokens: Math.min(inputTokens, 10000),
    cacheWriteTokens: 0,
  },
  outputTokenDetails: { textTokens: 1500, reasoningTokens: 500 },
});

describe("Grok 4.7 pricing", () => {
  it.each([
    [199999, false, 0.379998, 0.005, 0.009, 0.003, 0.411998],
    [200000, true, 0.76, 0.01, 0.018, 0.006, 0.809],
    [200001, true, 0.760004, 0.01, 0.018, 0.006, 0.809004],
  ] as const)("prices cached and reasoning tokens at %i prompt tokens", (
    inputTokens, isLongContext, inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
  ) => {
    expect(calculateCost({
      model: "grok-4.7", usage: usage(inputTokens),
      webSearchRequests: 1, codeExecutionRequests: 1,
      documentSearchRequests: 1, collectionsSearchRequests: 1,
    })).toMatchObject({
      isLongContext, inputCost, cacheReadCost, outputCost, reasoningCost, totalCost,
    });
  });

  it("registers the public API model without inventing a Fast model ID", () => {
    expect(getModelPricing("xai", "grok-4.7")).toBeDefined();
    expect(getModelPricing("xai", "grok-4.7-fast")).toBeUndefined();
    expect(getAllSupportedModels()).toContainEqual({ provider: "xai", modelId: "grok-4.7" });
  });

  it("requires fetched counts when an X Search call is reported", () => {
    expect(() => calculateCost({ model: "grok-4.7", usage: usage(), xSearchRequests: 1 }))
      .toThrow("requires xSearchPosts / xSearchUserProfiles");
    expect(calculateCost({ model: "grok-4.7", usage: usage(), xSearchRequests: 1,
      xSearchPosts: 0, xSearchUserProfiles: 0 }).xSearchCost).toBe(0);
  });

  it.each(["grok-4.7", "grok-4.6", "grok-4.3"])(
    "uses fetched counts instead of legacy call estimates for %s", (model) => {
      expect(calculateCost({ model, usage: usage(), xSearchRequests: 99,
        xSearchPosts: 20, xSearchUserProfiles: 3 }).xSearchCost).toBe(0.13);
    },
  );

  it("forwards fetched counts through callbacks and trackers", async () => {
    const options = { xSearchPosts: 20, xSearchUserProfiles: 3 };
    const result = { usage: usage(), toolCalls: [{ toolName: "x_search", toolCallId: "x-1" }] };
    expect(getCost("grok-4.7", result.usage, options).xSearchCost).toBe(0.13);
    await withCost("grok-4.7", ({ cost }) => {
      expect(cost.xSearchCost).toBe(0.13);
    }, options)(result);
    const tracker = createTracker();
    await tracker.onFinish("grok-4.7", undefined, options)(result);
    expect(tracker.getTotal().xSearchCost).toBe(0.13);
  });

  it("uses inclusive thresholds only for models that specify them", () => {
    expect(calculateCost({ model: "grok-4.6", usage: usage(200000) }).isLongContext).toBe(true);
    expect(calculateCost({ model: "gemini-3.1-pro-preview", usage: usage(200000) }).isLongContext).toBe(false);
    expect(calculateCost({ model: "gemini-3.1-pro-preview", usage: usage(200001) }).isLongContext).toBe(true);
  });
});

describe("retired Grok Imagine image IDs", () => {
  const noTokens: LanguageModelUsage = {
    inputTokens: 0, outputTokens: 0, totalTokens: 0,
    inputTokenDetails: { noCacheTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
    outputTokenDetails: { textTokens: 0, reasoningTokens: 0 },
  };

  it.each(["grok-imagine-image-quality", "grok-imagine-image-pro"])(
    "bills %s at grok-imagine-image-2.0 low-quality rates since 2026-11-02",
    (model) => {
      const at = (imageSize?: string) =>
        calculateCost({ model, usage: noTokens, imageGenerations: 1, imageSize }).imageGenerationCost;
      expect(at()).toBe(0.04);
      expect(at("1K")).toBe(0.04);
      expect(at("2K")).toBe(0.06);
    },
  );
});
