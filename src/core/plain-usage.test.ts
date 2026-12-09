import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { createTracker } from "../tracking/tracker";
import { getCost } from "../integrations/ai-sdk";
import type { TokenUsage } from "../shared/usage";

// Usage objects mapped by hand from non-AI-SDK clients, as in the README.
describe("plain usage objects (no AI SDK)", () => {
  it("prices totals only", () => {
    // 100k * $2 + 2k * $10 (gpt-6.2-sol)
    expect(calculateCost({ model: "gpt-6.2-sol", usage: { inputTokens: 100_000, outputTokens: 2000 } }))
      .toMatchObject({ inputCost: 0.2, outputCost: 0.02, totalCost: 0.22 });
  });

  it("derives uncached input and text output from the totals (OpenAI Responses mapping)", () => {
    const usage: TokenUsage = {
      inputTokens: 12_000,
      outputTokens: 800,
      inputTokenDetails: { cacheReadTokens: 4000 },
      outputTokenDetails: { reasoningTokens: 300 },
    };
    // 8k * $2 + 4k * $0.10 + 500 text * $10 + 300 reasoning * $10
    expect(calculateCost({ model: "gpt-6.2-sol", usage })).toMatchObject({
      inputCost: 0.016, cacheReadCost: 0.0004, outputCost: 0.005, reasoningCost: 0.003,
    });
  });

  it("accepts explicit cache splits (Anthropic mapping)", () => {
    const a = { input_tokens: 5000, output_tokens: 600, cache_read_input_tokens: 20_000, cache_creation_input_tokens: 1000 };
    const r = calculateCost({
      model: "claude-opus-5-5",
      usage: {
        inputTokens: a.input_tokens + a.cache_read_input_tokens + a.cache_creation_input_tokens,
        outputTokens: a.output_tokens,
        inputTokenDetails: {
          noCacheTokens: a.input_tokens,
          cacheReadTokens: a.cache_read_input_tokens,
          cacheWriteTokens: a.cache_creation_input_tokens,
        },
      },
    });
    expect(r.inputCost).toBeCloseTo(0.02, 9);
    expect(r.cacheReadCost).toBeCloseTo(0.004, 9);
    expect(r.cacheWriteCost).toBeCloseTo(0.005, 9);
    expect(r.outputCost).toBeCloseTo(0.012, 9);
  });

  it("works through getCost and the multi-model tracker", () => {
    expect(getCost("gpt-6.2-sol", { inputTokens: 100_000, outputTokens: 2000 }).totalCost).toBe(0.22);
    const tracker = createTracker();
    tracker.add("gpt-6.2-sol", { inputTokens: 100_000, outputTokens: 2000 });
    tracker.add("gpt-6.2-sol", { inputTokens: 100_000, outputTokens: 2000 });
    expect(tracker.getTotal().totalCost).toBeCloseTo(0.44, 9);
  });
});
