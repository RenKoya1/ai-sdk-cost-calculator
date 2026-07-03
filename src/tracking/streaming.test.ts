import { describe, it, expect } from "vitest";
import type { LanguageModelUsage } from "ai";
import { calculateStreamCost, createCostTracker } from "./streaming";

const usage: LanguageModelUsage = {
  inputTokens: 1_000_000,
  outputTokens: 1_000_000,
  totalTokens: 2_000_000,
  inputTokenDetails: {
    noCacheTokens: 1_000_000,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
  },
  outputTokenDetails: { textTokens: 1_000_000, reasoningTokens: 0 },
};

// gpt-4o: input $2.5/1M, output $10/1M -> 2.5 + 10 = 12.5

describe("calculateStreamCost", () => {
  it("prices a generateText-style result with a plain usage value", async () => {
    const cost = await calculateStreamCost({ usage }, { model: "gpt-4o" });
    expect(cost.totalCost).toBeCloseTo(12.5, 6);
    expect(cost.usage.inputTokens).toBe(1_000_000);
  });

  it("resolves a streamText-style Promise usage (regression: silent $0)", async () => {
    // streamText/streamObject expose `usage` as a Promise. Passing it through
    // unresolved previously priced to $0.
    const streamLike = { usage: Promise.resolve(usage) };
    const cost = await calculateStreamCost(streamLike, { model: "gpt-4o" });
    expect(cost.totalCost).toBeCloseTo(12.5, 6);
    expect(cost.usage.inputTokens).toBe(1_000_000);
  });

  it("awaits an outer Promise wrapping the result", async () => {
    const cost = await calculateStreamCost(
      Promise.resolve({ usage: Promise.resolve(usage) }),
      { model: "gpt-4o", costMultiplier: 2 },
    );
    expect(cost.totalCost).toBeCloseTo(25, 6);
  });
});

describe("createCostTracker", () => {
  it("accumulates cost across streamed completions", () => {
    const tracker = createCostTracker({ model: "gpt-4o" });
    tracker.addUsage(usage);
    tracker.addUsage(usage);
    expect(tracker.getRequestCount()).toBe(2);
    expect(tracker.getTotalCost().totalCost).toBeCloseTo(25, 6);
  });
});
