import { describe, it, expect } from "vitest";
import { calculateCost } from "./calculator";
import type { LanguageModelUsage } from "ai";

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

const imageUsage: LanguageModelUsage = {
  inputTokens: 3500,
  outputTokens: 4000,
  totalTokens: 7500,
  inputTokenDetails: { noCacheTokens: 3000, cacheReadTokens: 500, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 4000, reasoningTokens: 0 },
};

describe("GPT Image 2.5 — actual token billing", () => {
  it.each(["gpt-image-2.5-sunburst", "gpt-image-2.5-flare"])(
    "%s separates text, images, and cached input without charging per image again",
    (model) => {
      const cost = calculateCost({
        model,
        usage: imageUsage,
        imageInputTokens: 2000,
        imageCacheReadTokens: 200,
        imageGenerations: 2,
        imageSize: "max-2048x2048",
      });
      expect(cost).toMatchObject({
        inputCost: 0.005, // 1000 text input × $5/1M
        imageInputCost: 0.016, // 2000 uncached image input × $8/1M
        cacheReadCost: 0.000775, // 300 text × $1.25/1M + 200 image × $2/1M
        imageGenerationCost: 0.12, // 4000 image output × $30/1M
        outputCost: 0,
        totalCost: 0.141775,
      });
    },
  );

  it("prices output usage without requiring an image count or token split", () => {
    const cost = calculateCost({
      model: "gpt-image-2.5-flare",
      usage: {
        ...zeroUsage,
        outputTokens: 4000,
        totalTokens: 4000,
        outputTokenDetails: { textTokens: undefined, reasoningTokens: undefined },
      },
    });
    expect(cost.imageGenerationCost).toBe(0.12);
    expect(cost.totalCost).toBe(0.12);
  });

  it("requires token usage when only image count and quality/size are known", () => {
    expect(() => calculateCost({
      model: "gpt-image-2.5-sunburst",
      usage: zeroUsage,
      imageGenerations: 1,
      imageSize: "high-1024x1024",
    })).toThrow("requires output token usage");
  });

  it("does not charge image output for input-only usage", () => {
    const cost = calculateCost({ model: "gpt-image-2.5-flare", usage: zeroUsage });
    expect(cost.totalCost).toBe(0);
  });
});

describe("explicit image token splits", () => {
  it.each([
    ["gpt-image-2", 0.12],
    ["gpt-image-1.5", 0.128],
    ["chatgpt-image-latest", 0.128],
    ["gpt-image-1", 0.16],
    ["gpt-image-1-mini", 0.032],
  ])("uses actual image output for %s instead of the per-image estimate", (model, expected) => {
    const cost = calculateCost({
      model,
      usage: imageUsage,
      imageOutputTokens: 4000,
      imageGenerations: 2,
      imageSize: "high-1024x1024",
    });
    expect(cost.imageGenerationCost).toBe(expected);
    expect(cost.outputCost).toBe(0);
  });

  it("keeps native Gemini text output separate from actual image output", () => {
    const cost = calculateCost({
      model: "gemini-2.5-flash-image",
      usage: imageUsage,
      imageOutputTokens: 3000,
      imageGenerations: 1,
    });
    expect(cost.imageGenerationCost).toBe(0.09); // $30/1M
    expect(cost.outputCost).toBe(0.0025); // remaining 1000 text tokens × $2.50/1M
  });

  it("honors an explicit zero instead of falling back to a per-image estimate", () => {
    const cost = calculateCost({
      model: "gpt-image-2",
      usage: imageUsage,
      imageOutputTokens: 0,
      imageGenerations: 2,
    });
    expect(cost.imageGenerationCost).toBe(0);
  });

  it("caps image output to the tokens remaining after audio output", () => {
    const cost = calculateCost({
      model: "mixed-output",
      customPricing: {
        inputPer1MTokens: 5,
        outputPer1MTokens: 10,
        imageOutputPer1MTokens: 30,
        audioOutputPer1MTokens: 50,
      },
      usage: imageUsage,
      audioOutputTokens: 1000,
      imageOutputTokens: 9000,
    });
    expect(cost.audioOutputCost).toBe(0.05);
    expect(cost.imageGenerationCost).toBe(0.09);
    expect(cost.outputCost).toBe(0);
  });

  it.each([
    ["gpt-image-2.5-flare", 0.001],
    ["gpt-image-1.5", 0.001],
    ["gpt-image-1", 0.00125],
    ["gpt-image-1-mini", 0.000125],
  ])("caps cached image input to the cache pool for %s", (model, expected) => {
    const cost = calculateCost({ model, usage: imageUsage, imageCacheReadTokens: 9000 });
    expect(cost.cacheReadCost).toBe(expected);
  });

  it("falls back to regular token rates when no image rate exists", () => {
    const cost = calculateCost({
      model: "gpt-4o",
      usage: imageUsage,
      imageInputTokens: 2000,
      imageCacheReadTokens: 200,
      imageOutputTokens: 4000,
    });
    expect(cost).toEqual(calculateCost({ model: "gpt-4o", usage: imageUsage }));
  });

  it("does not increase text or cache charges for negative image counts", () => {
    const cost = calculateCost({
      model: "gpt-image-2",
      usage: imageUsage,
      imageInputTokens: -100,
      imageCacheReadTokens: -100,
      imageOutputTokens: -100,
    });
    expect(cost.inputCost).toBe(0.015);
    expect(cost.cacheReadCost).toBe(0.000625);
    expect(cost.imageInputCost).toBe(0);
    expect(cost.imageGenerationCost).toBe(0);
  });
});
