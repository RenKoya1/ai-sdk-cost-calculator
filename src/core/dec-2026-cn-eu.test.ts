import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { getModelPricing } from "../pricing";
import { calculateEmbeddingCost } from "../integrations/embedding";

// 100k input (20k cache read), 2k output
const usage: LanguageModelUsage = {
  inputTokens: 100_000, outputTokens: 2000, totalTokens: 102_000,
  inputTokenDetails: { noCacheTokens: 80_000, cacheReadTokens: 20_000, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 2000, reasoningTokens: 0 },
};

describe("December 2026 CN / EU provider updates", () => {
  it.each([
    ["glm", "glm-5.4"],
    ["qwen", "qwen4-35b-a3b"],
    ["qwen", "decision-model"],
    ["qwen", "qwen-audio-3.1-live"],
    ["mistral", "zai-glm-5-4"],
    ["perplexity", "pplx-embed-v2-context-9b"],
    ["perplexity", "pplx-embed-v2-context-0.6b"],
    ["perplexity", "pplx-decider-v1.3"],
    ["perplexity", "pplx-decider-flash-v1.3"],
    ["moonshot", "kimi-k2.7-code-highspeed"],
  ])("registers %s/%s", (provider, id) => {
    expect(getModelPricing(provider, id)).toBeDefined();
  });

  it("bills GLM-5.4 at GLM-5.3's rates", () => {
    // 80k*1.4 + 20k*0.26 + 2k*4.4
    expect(calculateCost({ model: "glm-5.4", usage }).totalCost).toBeCloseTo(0.112 + 0.0052 + 0.0088, 9);
  });

  it("bills Mistral-hosted GLM 5.4 with Mistral's cache rate", () => {
    // 80k*1.4 + 20k*0.14 + 2k*4.4
    expect(calculateCost({ model: "zai-glm-5-4", usage }).totalCost).toBeCloseTo(0.112 + 0.0028 + 0.0088, 9);
  });

  it("bills Qwen4 35B-A3B with cache hits and 5-minute cache creation", () => {
    const r = calculateCost({
      model: "qwen4-35b-a3b",
      usage: {
        ...usage,
        inputTokenDetails: { noCacheTokens: 70_000, cacheReadTokens: 20_000, cacheWriteTokens: 10_000 },
      },
    });
    // 70k*0.06 + 20k*0.003 + 10k*0.075 + 2k*0.36
    expect(r.totalCost).toBeCloseTo(0.0042 + 0.00006 + 0.00075 + 0.00072, 9);
  });

  it("bills the Qwen decision model on input only", () => {
    const r = calculateCost({ model: "decision-model", usage });
    expect(r.outputCost).toBe(0);
    // 80k*0.042 + 20k cache read at the input rate (no cache rate published)
    expect(r.totalCost).toBeCloseTo(0.0042, 9);
  });

  it("bills Qwen Audio 3.1 Live per session second", () => {
    const r = calculateCost({
      model: "qwen-audio-3.1-live",
      usage: { ...usage, inputTokens: 0, outputTokens: 0, totalTokens: 0,
        inputTokenDetails: { noCacheTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
        outputTokenDetails: { textTokens: 0, reasoningTokens: 0 } },
      sessionDurationSeconds: 100,
    });
    expect(r.totalCost).toBeCloseTo(0.071, 9);
  });

  it("bills Perplexity contextual embeddings v2 text tokens", () => {
    expect(calculateEmbeddingCost({ model: "pplx-embed-v2-context-9b", usage: 1_000_000 }).totalCost)
      .toBeCloseTo(0.12, 9);
    expect(calculateEmbeddingCost({ model: "pplx-embed-v2-context-0.6b", usage: 1_000_000 }).totalCost)
      .toBeCloseTo(0.02, 9);
  });
});
