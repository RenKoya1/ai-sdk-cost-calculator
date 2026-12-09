import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import {
  allPricing,
  applyPricingSchedule,
  calculateCost,
  calculateEmbeddingCost,
  calculateRealtimeCost,
  calculateSpeechCost,
  calculateTranscriptionCost,
  calculateVideoCost,
  createCostAwareAI,
  createCostTracker,
  createTracker,
  detectRequestsFromResult,
  flatPricing,
  getCost,
  getModelId,
  getModelPricing,
  getModelPricingByModelId,
  openaiPricing,
  type CostBreakdown,
} from "./index";

const baseUsage: LanguageModelUsage = {
  inputTokens: 100_000,
  outputTokens: 10_000,
  totalTokens: 110_000,
  inputTokenDetails: {
    noCacheTokens: 100_000,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
  },
  outputTokenDetails: {
    textTokens: 10_000,
    reasoningTokens: 0,
  },
};

function assertValidBreakdown(cost: CostBreakdown): void {
  for (const [key, value] of Object.entries(cost)) {
    if (typeof value === "number") {
      expect(Number.isFinite(value), `${key} must be finite`).toBe(true);
      expect(value, `${key} must be >= 0`).toBeGreaterThanOrEqual(0);
      expect(Object.is(value, -0), `${key} must not be -0`).toBe(false);
    }
  }
}

describe("security: immutability of built-in pricing tables", () => {
  it("deep-freezes built-in pricing registries and nested pricing objects", () => {
    expect(Object.isFrozen(allPricing)).toBe(true);
    expect(Object.isFrozen(flatPricing)).toBe(true);
    expect(Object.isFrozen(openaiPricing)).toBe(true);

    const gpt4o = getModelPricingByModelId("gpt-4o")!;
    expect(Object.isFrozen(gpt4o)).toBe(true);
    expect(() => {
      (gpt4o as { inputPer1MTokens: number }).inputPer1MTokens = 0;
    }).toThrow(TypeError);

    const imagine = getModelPricingByModelId("grok-imagine-image-2.0")!;
    expect(Object.isFrozen(imagine.imageGenerationPricing)).toBe(true);
    expect(() => {
      (imagine.imageGenerationPricing as Record<string, number>)["1K"] = 0;
    }).toThrow(TypeError);

    const deepseek = getModelPricingByModelId("deepseek-flash")!;
    expect(Object.isFrozen(deepseek.schedule)).toBe(true);
  });
});

describe("security: prototype chain & dynamic key lookup protection", () => {
  const protoKeys = ["constructor", "toString", "valueOf", "hasOwnProperty", "__proto__"];

  it.each(protoKeys)(
    "rejects prototype key %s in tracker and createCostAwareAI customPricing lookups",
    (key) => {
      const tracker = createTracker({ customPricing: {} });
      expect(() => tracker.add(key, baseUsage)).toThrow(/Unknown model/);

      const ai = createCostAwareAI({ customPricing: {} });
      expect(() => ai.calculate(key, baseUsage)).toThrow(/Unknown model/);
    },
  );

  it.each(protoKeys)(
    "does not let imageSize=%s hit Object.prototype on image models",
    (sizeKey) => {
      // Dedicated per-image model
      const dedicated = calculateCost({
        model: "grok-imagine-image-2.0",
        usage: { ...baseUsage, inputTokens: 0, outputTokens: 0, totalTokens: 0, inputTokenDetails: { noCacheTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 }, outputTokenDetails: { textTokens: 0, reasoningTokens: 0 } },
        imageGenerations: 1,
        imageSize: sizeKey,
      });
      assertValidBreakdown(dedicated);
      expect(dedicated.imageGenerationCost).toBe(0.04);

      // Native token-billed image model (imageOutputTokensBySize)
      const native = calculateCost({
        model: "gemini-3-pro-image",
        usage: { ...baseUsage, outputTokens: 1120, outputTokenDetails: { textTokens: 1120, reasoningTokens: 0 } },
        imageGenerations: 1,
        imageSize: sizeKey,
      });
      assertValidBreakdown(native);
      expect(native.imageGenerationCost).toBeGreaterThan(0);
    },
  );

  it("handles non-string or null runtime model inputs defensively", () => {
    expect(getModelId(null as unknown as string)).toBe("");
    expect(getModelId(undefined as unknown as string)).toBe("");
    expect(getModelPricing(null as unknown as string, "gpt-4o")).toBeUndefined();
    expect(getModelPricing("openai", null as unknown as string)).toBeUndefined();
    expect(getModelPricingByModelId(null as unknown as string)).toBeUndefined();
    expect(() =>
      calculateCost({ model: null as unknown as string, usage: baseUsage }),
    ).toThrow(/Unknown model/);
  });
});

describe("security: numeric injection (NaN, Infinity, negatives)", () => {
  it("sanitizes NaN, Infinity, -Infinity, and negative usage fields without poisoning totals", () => {
    const poisonedUsage = {
      inputTokens: Number.NaN,
      outputTokens: Number.POSITIVE_INFINITY,
      totalTokens: Number.NEGATIVE_INFINITY,
      inputTokenDetails: {
        noCacheTokens: Number.POSITIVE_INFINITY,
        cacheReadTokens: Number.NaN,
        cacheWriteTokens: -5000,
      },
      outputTokenDetails: {
        textTokens: Number.NaN,
        reasoningTokens: -100,
      },
    } as LanguageModelUsage;

    const cost = calculateCost({ model: "gpt-4o", usage: poisonedUsage });
    assertValidBreakdown(cost);
    expect(cost.totalCost).toBe(0);
  });

  it("does not allow NaN modality tokens to wipe out regular inputCost", () => {
    const cost = calculateCost({
      model: "gemini-2.5-flash",
      usage: baseUsage,
      audioInputTokens: Number.NaN,
      imageInputTokens: Number.POSITIVE_INFINITY,
      videoInputTokens: -999,
      webSearchRequests: Number.POSITIVE_INFINITY,
      imageGenerations: Number.NaN,
      cacheStorageTokenHours: Number.POSITIVE_INFINITY,
    });
    assertValidBreakdown(cost);
    // Regular input tokens (100k) must still be billed, never wiped to 0 by NaN!
    expect(cost.inputCost).toBeGreaterThan(0);
  });

  it("rejects non-finite or negative costMultiplier across all entry points", () => {
    const badMultipliers = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -1, -0.001];

    for (const bad of badMultipliers) {
      expect(() => getCost("gpt-4o", baseUsage, { costMultiplier: bad })).toThrow(RangeError);
      expect(() => createTracker().add("gpt-4o", baseUsage, { costMultiplier: bad })).toThrow(RangeError);
      expect(() => createCostTracker({ model: "gpt-4o", costMultiplier: bad }).addUsage(baseUsage)).toThrow(RangeError);
      expect(() => calculateEmbeddingCost({ model: "text-embedding-3-small", usage: 1000, costMultiplier: bad })).toThrow(RangeError);
      expect(() => calculateSpeechCost({ model: "tts-1", characters: 100, costMultiplier: bad })).toThrow(RangeError);
      expect(() => calculateTranscriptionCost({ model: "whisper-1", durationInSeconds: 60, costMultiplier: bad })).toThrow(RangeError);
      expect(() => calculateVideoCost({ model: "veo-3.0-generate-001", seconds: 5, costMultiplier: bad })).toThrow(RangeError);
      expect(() => calculateRealtimeCost({ model: "gpt-realtime", usage: { inputTextTokens: 100 }, costMultiplier: bad })).toThrow(RangeError);
    }

    // Zero multiplier is valid (e.g., 100% discount / free tier)
    expect(getCost("gpt-4o", baseUsage, { costMultiplier: 0 }).totalCost).toBe(0);
  });

  it("rejects non-finite or negative addCost amounts without corrupting tracker state", () => {
    const tracker = createTracker();
    const ai = createCostAwareAI();
    tracker.addCost(1.25, "valid");
    ai.addCost(1.25, "valid");

    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -0.5]) {
      expect(() => tracker.addCost(bad, "bad")).toThrow(RangeError);
      expect(() => ai.addCost(bad, "bad")).toThrow(RangeError);
    }

    expect(tracker.getAdditionalCosts()).toHaveLength(1);
    expect(tracker.getAdditionalCostTotal()).toBe(1.25);
    expect(ai.getTotal().totalCost).toBe(1.25);
  });

  it("sanitizes non-finite inputs in speech, transcription, video, embedding, and realtime", () => {
    assertValidBreakdown(calculateSpeechCost({ model: "tts-1", characters: Number.POSITIVE_INFINITY }));
    assertValidBreakdown(calculateSpeechCost({ model: "tts-1", characters: Number.NaN }));
    assertValidBreakdown(calculateTranscriptionCost({ model: "whisper-1", durationInSeconds: Number.POSITIVE_INFINITY }));
    assertValidBreakdown(calculateVideoCost({ model: "veo-3.0-generate-001", seconds: Number.NaN, videos: Number.POSITIVE_INFINITY }));
    assertValidBreakdown(calculateEmbeddingCost({ model: "text-embedding-3-small", usage: Number.POSITIVE_INFINITY }));
    assertValidBreakdown(calculateRealtimeCost({
      model: "gpt-realtime",
      usage: { inputTextTokens: Number.NaN, inputAudioTokens: Number.POSITIVE_INFINITY, outputAudioTokens: -10 },
    }));
  });

  it("validates schedule outside.multiplier and Date inputs in applyPricingSchedule", () => {
    const scheduled = {
      inputPer1MTokens: 1,
      outputPer1MTokens: 2,
      schedule: { windowsUtc: [{ days: [1], hours: [1, 4] as [number, number] }], outside: { multiplier: -0.5 } },
    };
    expect(() => applyPricingSchedule(scheduled, new Date("2026-12-07T02:00:00Z"))).toThrow(RangeError);
    expect(() =>
      applyPricingSchedule(
        { ...scheduled, schedule: { ...scheduled.schedule, outside: { multiplier: Number.NaN } } },
        new Date("2026-12-07T02:00:00Z"),
      ),
    ).toThrow(RangeError);
    expect(() =>
      applyPricingSchedule(
        { ...scheduled, schedule: { ...scheduled.schedule, outside: { multiplier: 0.5 } } },
        "2026-12-07" as unknown as Date,
      ),
    ).toThrow(RangeError);
  });
});

describe("security: ReDoS / oversized inputs and request auto-detection", () => {
  it("handles huge adversarial model IDs in bounded time", () => {
    const start = performance.now();
    const huge1 = "-0".repeat(50_000) + "x";
    const huge2 = "gpt-4o-" + "a".repeat(100_000) + "-2026-01-01";
    expect(getModelPricingByModelId(huge1)).toBeUndefined();
    expect(getModelPricingByModelId(huge2)).toBeUndefined();
    expect(performance.now() - start).toBeLessThan(20);
  });

  it("ignores empty or whitespace-only custom tool patterns in detectRequestsFromResult", () => {
    const result = {
      steps: [{ toolCalls: [{ toolName: "get_weather" }, { toolName: "lookup_order" }] }],
    };
    const detected = detectRequestsFromResult(result, {
      webSearchTools: ["", "   "],
      imageGenerationTools: [""],
    });
    expect(detected.webSearchRequests).toBe(0);
    expect(detected.imageGenerations).toBe(0);
  });

  it("handles null/undefined result gracefully in detectRequestsFromResult", () => {
    expect(detectRequestsFromResult(null as unknown as Record<string, never>).webSearchRequests).toBe(0);
    expect(detectRequestsFromResult(undefined as unknown as Record<string, never>).imageGenerations).toBe(0);
  });
});
