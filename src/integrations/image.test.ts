import { describe, expect, it } from "vitest";
import type { LanguageModelUsage } from "ai";
import { createCostAwareAI, getCost, withCost } from "./ai-sdk";
import { createTracker } from "../tracking/tracker";

const model = "gpt-image-2.5-sunburst";
const usage: LanguageModelUsage = {
  inputTokens: 3500,
  outputTokens: 4000,
  totalTokens: 7500,
  inputTokenDetails: { noCacheTokens: 3000, cacheReadTokens: 500, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 4000, reasoningTokens: 0 },
};
const options = {
  imageInputTokens: 2000,
  imageCacheReadTokens: 200,
  imageOutputTokens: 4000,
  imageGenerations: 1,
  costMultiplier: 2,
};
const expected = {
  inputCost: 0.01,
  imageInputCost: 0.032,
  cacheReadCost: 0.00155,
  imageGenerationCost: 0.24,
  totalCost: 0.28355,
};

describe("image billing through integrations and trackers", () => {
  it("forwards image modifiers through getCost and withCost", async () => {
    expect(getCost(model, usage, options)).toMatchObject(expected);
    let callbackCost;
    await withCost(model, ({ cost }) => { callbackCost = cost; }, options)({ usage });
    expect(callbackCost).toMatchObject(expected);
  });

  it("forwards explicit token overrides, including zero", () => {
    expect(getCost(model, usage, { ...options, imageOutputTokens: 0 }).imageGenerationCost).toBe(0);
    expect(createTracker().add(model, usage, { ...options, imageOutputTokens: 0 }).imageGenerationCost).toBe(0);
  });

  it("accumulates image charges in createCostAwareAI", async () => {
    const ai = createCostAwareAI();
    expect(ai.calculate(model, usage, options)).toMatchObject(expected);
    await ai.onFinish(model, undefined, options)({ usage });
    expect(ai.getTotal().totalCost).toBe(0.5671);
  });

  it("accumulates image charges through add and detected onFinish calls", async () => {
    const tracker = createTracker();
    expect(tracker.add(model, usage, options)).toMatchObject(expected);
    const result = {
      usage,
      toolCalls: [{ toolName: "image_generation", toolCallId: "image-1" }],
    };
    await tracker.onFinish(model, undefined, { ...options, imageGenerations: undefined })(result);
    expect(tracker.getModel(model)?.cost.totalCost).toBe(0.5671);
    expect(tracker.getTotal().totalCost).toBe(0.5671);
    expect(tracker.getTotalRequestCount()).toBe(2);
  });
});
