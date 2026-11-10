import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { getAllSupportedModels, getModelPricing } from "../pricing";

const usage: LanguageModelUsage = {
  inputTokens: 100_000, outputTokens: 2000, totalTokens: 102_000,
  inputTokenDetails: { noCacheTokens: 80_000, cacheReadTokens: 20_000, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 1500, reasoningTokens: 500 },
};

describe("November 2026 OpenRouter model additions", () => {
  it.each([
    "anthropic/claude-fable-5.2",
    "openai/gpt-6.1-terra",
    "openai/gpt-6.1-terra-pro",
    "moonshotai/kimi-k3.1-pro",
    "google/gemini-omni-1.1-flash",
    "google/gemini-omni-1.2-flash",
    "meta/muse-ember",
    "z-ai/glm-5.3-flashx-legal",
  ])("registers openrouter/%s", (modelId) => {
    expect(getModelPricing("openrouter", modelId)).toBeDefined();
    expect(getAllSupportedModels()).toContainEqual({ provider: "openrouter", modelId });
  });

  it("bills anthropic/claude-fable-5.2 at OpenRouter rates", () => {
    const cost = calculateCost({ model: "anthropic/claude-fable-5.2", usage });
    expect(cost.inputCost).toBeCloseTo(0.64, 10);
    expect(cost.cacheReadCost).toBeCloseTo(0.004, 10);
    expect(cost.outputCost).toBeCloseTo(0.06, 10);
    expect(cost.reasoningCost).toBeCloseTo(0.02, 10);
    expect(cost.totalCost).toBeCloseTo(0.724, 10);
  });

  it.each(["openai/gpt-6.1-terra", "openai/gpt-6.1-terra-pro"])(
    "bills %s at the long-context tier from 272K prompt tokens", (model) => {
      const longUsage: LanguageModelUsage = {
        inputTokens: 272_000, outputTokens: 1000, totalTokens: 273_000,
        inputTokenDetails: { noCacheTokens: 272_000, cacheReadTokens: 0, cacheWriteTokens: 0 },
        outputTokenDetails: { textTokens: 1000, reasoningTokens: 0 },
      };
      expect(calculateCost({ model, usage: longUsage }).totalCost).toBeCloseTo(0.5515, 10);
      expect(calculateCost({ model, usage }).totalCost).toBeCloseTo(0.091, 10);
    },
  );

  it("bills moonshotai/kimi-k3.1-pro at OpenRouter rates", () => {
    const cost = calculateCost({ model: "moonshotai/kimi-k3.1-pro", usage });
    expect(cost.totalCost).toBeCloseTo(0.184, 10);
  });

  it("bills meta/muse-ember cache writes and web search", () => {
    const cost = calculateCost({
      model: "meta/muse-ember",
      webSearchRequests: 4,
      usage: {
        ...usage,
        inputTokenDetails: { noCacheTokens: 90_000, cacheReadTokens: 5000, cacheWriteTokens: 5000 },
      },
    });
    expect(cost.cacheWriteCost).toBeCloseTo(0.000625, 10);
    expect(cost.webSearchCost).toBeCloseTo(0.01, 10);
    expect(cost.totalCost).toBeCloseTo(0.020645, 10);
  });
});
