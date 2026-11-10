import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { getModelPricing } from "../pricing";

const usage = (input: number, output: number, cacheRead = 0): LanguageModelUsage => ({
  inputTokens: input, outputTokens: output, totalTokens: input + output,
  inputTokenDetails: { noCacheTokens: input - cacheRead, cacheReadTokens: cacheRead, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: output, reasoningTokens: 0 },
});

describe("November 2026 CN provider updates", () => {
  it.each([
    ["glm", "glm-5.3-flashx-legal"],
    ["qwen", "qwen3.6-plus"],
    ["qwen", "qwen3.6-flash"],
    ["deepseek", "deepseek-flash"],
  ])("registers %s/%s", (provider, id) => {
    expect(getModelPricing(provider, id)).toBeDefined();
  });

  it("prices glm-5.3-flashx-legal", () => {
    const r = calculateCost({ model: "glm-5.3-flashx-legal", usage: usage(100_000, 10_000, 20_000) });
    // 80k*0.37 + 20k*0.075 + 10k*1.25 per 1M = 0.0296 + 0.0015 + 0.0125
    expect(r.totalCost).toBeCloseTo(0.0436, 8);
  });

  it("prices qwen3.6-plus base tier", () => {
    const r = calculateCost({ model: "qwen3.6-plus", usage: usage(100_000, 10_000) });
    expect(r.totalCost).toBeCloseTo(0.08, 8); // 0.05 + 0.03
  });

  it("prices qwen3.6-flash long-context tier", () => {
    const r = calculateCost({ model: "qwen3.6-flash", usage: usage(300_000, 10_000) });
    expect(r.totalCost).toBeCloseTo(0.34, 8); // 0.30 + 0.04
  });

  it("keeps deepseek-flash rates", () => {
    const r = calculateCost({ model: "deepseek-flash", usage: usage(1_000_000, 100_000) });
    expect(r.totalCost).toBeCloseTo(0.42, 8); // 0.30 + 0.12
  });
});
