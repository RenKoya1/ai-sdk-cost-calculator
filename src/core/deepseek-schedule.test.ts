import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { applyPricingSchedule, getModelPricingByModelId, pricingAt } from "../pricing";

// 100k input (20k cache read), 2k output
const usage: LanguageModelUsage = {
  inputTokens: 100_000, outputTokens: 2000, totalTokens: 102_000,
  inputTokenDetails: { noCacheTokens: 80_000, cacheReadTokens: 20_000, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 2000, reasoningTokens: 0 },
};

// 2026-12-07 is a Monday.
const at = (iso: string) => new Date(iso);
const PEAK = { inputPer1MTokens: 0.3, outputPer1MTokens: 1.2, cacheReadPer1MTokens: 0.006 };
const OFF_PEAK = { inputPer1MTokens: 0.15, outputPer1MTokens: 0.6, cacheReadPer1MTokens: 0.003 };

describe("DeepSeek peak / off-peak schedule", () => {
  it.each([
    ["Monday 01:00 UTC (window start)", "2026-12-07T01:00:00Z", PEAK],
    ["Monday 03:59 UTC", "2026-12-07T03:59:59Z", PEAK],
    ["Monday 04:00 UTC (window end)", "2026-12-07T04:00:00Z", OFF_PEAK],
    ["Monday 05:30 UTC (between windows)", "2026-12-07T05:30:00Z", OFF_PEAK],
    ["Friday 09:59 UTC", "2026-12-11T09:59:00Z", PEAK],
    ["Friday 10:00 UTC", "2026-12-11T10:00:00Z", OFF_PEAK],
    ["Monday 00:59 UTC", "2026-12-07T00:59:00Z", OFF_PEAK],
    ["Saturday 02:00 UTC", "2026-12-12T02:00:00Z", OFF_PEAK],
    ["Sunday 02:00 UTC", "2026-12-13T02:00:00Z", OFF_PEAK],
  ] as const)("resolves deepseek-flash at %s", (_label, iso, expected) => {
    const resolved = pricingAt("deepseek-flash", at(iso))!;
    expect(resolved).toEqual(expected);
    expect(resolved.schedule).toBeUndefined();
  });

  it("bills a full day off-peak on an excluded (holiday) date", () => {
    expect(pricingAt("deepseek-flash", at("2026-12-07T02:00:00Z"), { excludedDates: ["2026-12-07"] }))
      .toEqual(OFF_PEAK);
    expect(pricingAt("deepseek-flash", at("2026-12-08T02:00:00Z"), { excludedDates: ["2026-12-07"] }))
      .toEqual(PEAK);
  });

  it("rejects malformed excluded dates and invalid times", () => {
    expect(() => pricingAt("deepseek-flash", at("2026-12-07T02:00:00Z"), { excludedDates: ["12/07/2026"] }))
      .toThrow(RangeError);
    expect(() => pricingAt("deepseek-flash", new Date(Number.NaN))).toThrow(RangeError);
  });

  it("halves the V4 Pro route off-peak", () => {
    expect(pricingAt("deepseek-v4-pro", at("2026-12-13T12:00:00Z"))).toEqual({
      inputPer1MTokens: 0.66, outputPer1MTokens: 1.98, cacheReadPer1MTokens: 0.022,
    });
  });

  it("keeps calculateCost on peak rates unless a resolved price is passed", () => {
    // Peak: 80k*0.3 + 20k*0.006 + 2k*1.2 = 0.024 + 0.00012 + 0.0024
    expect(calculateCost({ model: "deepseek-flash", usage }).totalCost).toBeCloseTo(0.02652, 9);
    const offPeak = calculateCost({
      model: "deepseek-flash",
      usage,
      customPricing: pricingAt("deepseek-flash", at("2026-12-13T02:00:00Z")),
    });
    expect(offPeak.totalCost).toBeCloseTo(0.01326, 9);
  });

  it("does not attach the schedule to the gateway ID", () => {
    expect(getModelPricingByModelId("deepseek-v4.1-flash")?.schedule).toBeUndefined();
  });

  it("returns undefined for unknown models and leaves unscheduled records alone", () => {
    expect(pricingAt("no-such-model", at("2026-12-13T02:00:00Z"))).toBeUndefined();
    const gpt = getModelPricingByModelId("gpt-6.2-sol")!;
    expect(applyPricingSchedule(gpt, at("2026-12-13T02:00:00Z"))).toBe(gpt);
  });

  it("scales only per-1M-token rates outside the window", () => {
    const custom = applyPricingSchedule({
      inputPer1MTokens: 2,
      outputPer1MTokens: 8,
      longContextInputPer1MTokens: 4,
      webSearchPer1kRequests: 10,
      imageGenerationPerImage: 0.04,
      schedule: { windowsUtc: [{ days: [1], hours: [0, 12] }], outside: { multiplier: 0.25 } },
    }, at("2026-12-07T13:00:00Z"));
    expect(custom).toEqual({
      inputPer1MTokens: 0.5,
      outputPer1MTokens: 2,
      longContextInputPer1MTokens: 1,
      webSearchPer1kRequests: 10,
      imageGenerationPerImage: 0.04,
    });
  });
});
