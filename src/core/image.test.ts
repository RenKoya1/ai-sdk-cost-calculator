import { describe, it, expect } from "vitest";
import { calculateCost } from "./calculator";

const zeroUsage = {
  inputTokens: 0,
  outputTokens: 0,
  totalTokens: 0,
  inputTokenDetails: { noCacheTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 0, reasoningTokens: 0 },
};

describe("dedicated image models — per-image quality/size matrix", () => {
  it("gpt-image-2 bills by quality and size", () => {
    const at = (imageSize: string) =>
      calculateCost({ model: "gpt-image-2", usage: zeroUsage, imageGenerations: 1, imageSize })
        .imageGenerationCost;

    expect(at("low-1024x1024")).toBeCloseTo(0.006, 6);
    expect(at("high-1024x1024")).toBeCloseTo(0.211, 6);
    expect(at("medium-1024x1536")).toBeCloseTo(0.041, 6);
    expect(at("high-1536x1024")).toBeCloseTo(0.165, 6);
    // bare size aliases medium
    expect(at("1024x1024")).toBeCloseTo(0.053, 6);
  });

  it("defaults to medium 1024x1024 when imageSize is omitted", () => {
    const cost = calculateCost({
      model: "gpt-image-2",
      usage: zeroUsage,
      imageGenerations: 2,
    });
    expect(cost.imageGenerationCost).toBeCloseTo(0.106, 6); // 2 × $0.053
  });

  it("gpt-image-1-mini is the cheapest tier", () => {
    const cost = calculateCost({
      model: "gpt-image-1-mini",
      usage: zeroUsage,
      imageGenerations: 1,
      imageSize: "low-1024x1024",
    });
    expect(cost.imageGenerationCost).toBeCloseTo(0.005, 6);
  });

  it("bills reference-image input tokens at the image input rate (edits)", () => {
    // gpt-image-2 image input = $8/1M. 1M image input tokens → $8.
    const cost = calculateCost({
      model: "gpt-image-2",
      usage: {
        ...zeroUsage,
        inputTokens: 1_000_000,
        totalTokens: 1_000_000,
        inputTokenDetails: { noCacheTokens: 1_000_000, cacheReadTokens: 0, cacheWriteTokens: 0 },
      },
      imageInputTokens: 1_000_000,
    });
    expect(cost.imageInputCost).toBeCloseTo(8, 6);
    expect(cost.inputCost).toBe(0); // all input was image, none text
  });
});
