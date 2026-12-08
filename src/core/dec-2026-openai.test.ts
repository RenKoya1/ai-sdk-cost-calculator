import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { getModelPricing, openaiPricing } from "../pricing";

const usage = (noCache: number, cacheRead: number, cacheWrite = 0): LanguageModelUsage => ({
  inputTokens: noCache + cacheRead + cacheWrite,
  outputTokens: 2000,
  totalTokens: noCache + cacheRead + cacheWrite + 2000,
  inputTokenDetails: { noCacheTokens: noCache, cacheReadTokens: cacheRead, cacheWriteTokens: cacheWrite },
  outputTokenDetails: { textTokens: 1500, reasoningTokens: 500 },
});

describe("December 2026 OpenAI updates", () => {
  it.each([
    "gpt-6.2-astra-healthcare",
    "gpt-6.2-sol-healthcare",
    "gpt-6-astra-healthcare",
    "gpt-6.1-sol-healthcare",
    "gpt-live-1.1",
    "gpt-5.5-cyber-preview",
  ])("registers %s", (id) => {
    expect(getModelPricing("openai", id)).toBeDefined();
  });

  it.each(["gpt-5.6-sol", "gpt-5.6", "daybreak-blue-latest", "gpt-daybreak-blue-latest"])(
    "bills %s at GPT-5.6 Sol list rates after the promotion ended",
    (model) => {
      // 80k*5 + 20k*0.5 + 1500*30 + 500*30
      expect(calculateCost({ model, usage: usage(80_000, 20_000) })).toMatchObject({
        inputCost: 0.4, cacheReadCost: 0.01, outputCost: 0.045, reasoningCost: 0.015, totalCost: 0.47,
      });
      // >272K: whole request at $10 / $45 / $1
      expect(calculateCost({ model, usage: usage(280_000, 20_000) })).toMatchObject({
        isLongContext: true, inputCost: 2.8, cacheReadCost: 0.02, outputCost: 0.0675, reasoningCost: 0.0225,
      });
    },
  );

  it("bills healthcare configurations at their base models' rates without web search", () => {
    for (const [config, base] of [
      ["gpt-6.2-astra-healthcare", "gpt-6.2-astra"],
      ["gpt-6.2-sol-healthcare", "gpt-6.2-sol"],
    ]) {
      const { webSearchPer1kRequests, ...baseRates } = openaiPricing[base];
      expect(webSearchPer1kRequests).toBe(10);
      expect(openaiPricing[config], config).toEqual(baseRates);
    }
    expect(calculateCost({ model: "gpt-6-astra-healthcare", usage: usage(300_000, 0) })).toMatchObject({
      isLongContext: true, inputCost: 6, outputCost: 0.1125,
    });
    expect(calculateCost({ model: "gpt-6.1-sol-healthcare", usage: usage(80_000, 20_000) })).toMatchObject({
      inputCost: 0.16, cacheReadCost: 0.002, webSearchCost: 0,
    });
  });

  it("bills GPT-6 Cyber long-context cache writes and web search", () => {
    // 260k uncached + 20k cache write = 280k > 272K: write at $50
    const r = calculateCost({ model: "gpt-6-cyber", usage: usage(260_000, 0, 20_000), webSearchRequests: 1 });
    expect(r.isLongContext).toBe(true);
    expect(r.cacheWriteCost).toBeCloseTo(1, 9);
    expect(r.webSearchCost).toBeCloseTo(0.01, 9);
  });

  it("bills GPT-Live 1.1 per active minute", () => {
    const r = calculateCost({
      model: "gpt-live-1.1",
      usage: usage(0, 0),
      sessionDurationSeconds: 90,
    });
    expect(r.totalCost).toBeCloseTo(0.075, 9);
  });
});
