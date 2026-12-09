import { describe, it, expect } from "vitest";
import { createMultiModelTracker } from "./tracker";
import { createCostAwareAI } from "../integrations/ai-sdk";
import type { ModelPricing } from "../pricing";

const testPricing: ModelPricing = {
  inputPer1MTokens: 1,
  outputPer1MTokens: 1,
  // $100 per 1,000 calls => $0.1 per call
  webSearchPer1kRequests: 100,
  codeExecutionPer1kRequests: 100,
};

const zeroUsage = {
  inputTokens: 0,
  outputTokens: 0,
  totalTokens: 0,
  inputTokenDetails: { noCacheTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 0, reasoningTokens: 0 },
};

describe("createMultiModelTracker().onFinish — request auto-detection", () => {
  it("auto-detects xAI code execution tool calls and bills them", async () => {
    const tracker = createMultiModelTracker({
      customPricing: { "grok-test": testPricing },
    });

    const result = {
      usage: zeroUsage,
      toolCalls: [{ toolName: "code_execution" }],
    };

    let captured: { codeExecutionCost: number } | undefined;
    await tracker.onFinish("grok-test", ({ cost }) => {
      captured = cost;
    })(result);

    expect(captured?.codeExecutionCost).toBeGreaterThan(0);
  });

  it("does not double-bill AI SDK v7 aggregated tool calls", async () => {
    const tracker = createMultiModelTracker({
      customPricing: { "gpt-test": testPricing },
    });
    const call = { toolName: "web_search" };
    const result = {
      usage: zeroUsage,
      toolCalls: [call],
      steps: [{ toolCalls: [call] }],
    };

    let captured: { webSearchCost: number } | undefined;
    await tracker.onFinish("gpt-test", ({ cost }) => {
      captured = cost;
    })(result);

    expect(captured?.webSearchCost).toBe(0.1);
  });

  it("rounds accumulated costs and isolates internal state across tracker and createCostAwareAI", () => {
    const smallUsage = {
      inputTokens: 123,
      outputTokens: 456,
      totalTokens: 579,
      inputTokenDetails: { noCacheTokens: 123, cacheReadTokens: 0, cacheWriteTokens: 0 },
      outputTokenDetails: { textTokens: 456, reasoningTokens: 0 },
    };

    const tracker = createMultiModelTracker();
    const ai = createCostAwareAI();
    for (let i = 0; i < 7; i++) {
      tracker.add("gpt-4o", smallUsage);
      ai.calculate("gpt-4o", smallUsage);
    }

    const modelSummary = tracker.getModel("gpt-4o")!;
    expect(modelSummary.cost.totalCost).toBe(0.034076);
    modelSummary.cost.totalCost = 999;
    expect(tracker.getModel("gpt-4o")!.cost.totalCost).toBe(0.034076);

    const aiModel = ai.getModel("gpt-4o")!;
    expect(aiModel.totalCost).toBe(0.034076);
    expect(ai.getTotal().totalCost).toBe(0.034076);
    aiModel.totalCost = 999;
    expect(ai.getModel("gpt-4o")!.totalCost).toBe(0.034076);
  });
});
