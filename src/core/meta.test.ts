import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { getModelPricing, getModelPricingByModelId } from "../pricing";
import { calculateTranscriptionCost } from "../integrations/transcription";

const usage = (noCache: number, cacheRead: number, output: number): LanguageModelUsage => ({
  inputTokens: noCache + cacheRead,
  outputTokens: output,
  totalTokens: noCache + cacheRead + output,
  inputTokenDetails: { noCacheTokens: noCache, cacheReadTokens: cacheRead, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: output, reasoningTokens: 0 },
});

const zeroUsage = usage(0, 0, 0);

describe("Meta Model API", () => {
  it.each([
    "muse-wonder-1.0",
    "muse-spark-1.3",
    "muse-spark-1.2",
    "muse-spark-1.1",
    "muse-spark-1.3-contributor",
    "muse-spark-1.2-contributor",
    "muse-ember-1.1",
    "muse-ember-1.0",
    "muse-image-1.0",
    "muse-voice-transcribe-1.0",
  ])("registers meta %s", (id) => {
    expect(getModelPricing("meta", id)).toBeDefined();
  });

  it("registers no unversioned aliases", () => {
    expect(getModelPricingByModelId("muse-ember")).toBeUndefined();
    expect(getModelPricingByModelId("muse-spark")).toBeUndefined();
    expect(getModelPricingByModelId("muse-wonder")).toBeUndefined();
  });

  it("bills Muse Wonder with cache read and web search", () => {
    // 80k*4 + 20k*0.2 + 2k*20 + 1 search*0.0025
    const r = calculateCost({
      model: "muse-wonder-1.0",
      usage: usage(80_000, 20_000, 2000),
      webSearchRequests: 1,
    });
    expect(r.totalCost).toBeCloseTo(0.32 + 0.004 + 0.04 + 0.0025, 9);
  });

  it("bills Muse Spark 1.3 Standard and Contributor modes", () => {
    const standard = calculateCost({ model: "muse-spark-1.3", usage: usage(80_000, 20_000, 2000) });
    // 80k*1.25 + 20k*0.15 + 2k*4.25
    expect(standard.totalCost).toBeCloseTo(0.1 + 0.003 + 0.0085, 9);

    const contributor = calculateCost({
      model: "muse-spark-1.3-contributor",
      usage: usage(80_000, 20_000, 2000),
    });
    // 80k*0.1 + 20k*0.002 + 2k*0.2
    expect(contributor.totalCost).toBeCloseTo(0.008 + 0.00004 + 0.0004, 9);
  });

  it("bills Muse Ember 1.1 at one rate past 200K input", () => {
    // 250k*0.07 + 50k*0.002 + 10k*0.35
    const r = calculateCost({ model: "muse-ember-1.1", usage: usage(250_000, 50_000, 10_000) });
    expect(r.isLongContext).toBe(false);
    expect(r.totalCost).toBeCloseTo(0.0175 + 0.0001 + 0.0035, 9);
  });

  it("bills Muse Ember 1.0 at the base tier up to 200K input", () => {
    // 150k*0.1 + 50k*0.004 + 10k*0.5
    const r = calculateCost({ model: "muse-ember-1.0", usage: usage(150_000, 50_000, 10_000) });
    expect(r.isLongContext).toBe(false);
    expect(r.totalCost).toBeCloseTo(0.015 + 0.0002 + 0.005, 9);
  });

  it("bills the whole Muse Ember 1.0 request at the >200K tier, counting cached tokens", () => {
    // 150k uncached + 60k cached = 210k input → whole request at the high tier:
    // 150k*0.3 + 60k*0.012 + 10k*1.5
    const r = calculateCost({ model: "muse-ember-1.0", usage: usage(150_000, 60_000, 10_000) });
    expect(r.isLongContext).toBe(true);
    expect(r.totalCost).toBeCloseTo(0.045 + 0.00072 + 0.015, 9);
  });

  it("bills Muse Image at a flat $0.01 per image", () => {
    const r = calculateCost({ model: "muse-image-1.0", usage: zeroUsage, imageGenerations: 3 });
    expect(r.imageGenerationCost).toBeCloseTo(0.03, 9);
    expect(r.totalCost).toBeCloseTo(0.03, 9);
  });

  it("bills Muse Voice Transcribe at $0.18 per hour", () => {
    const batch = calculateTranscriptionCost({
      model: "muse-voice-transcribe-1.0",
      durationInSeconds: 3600,
    });
    expect(batch.transcriptionCost).toBeCloseTo(0.18, 9);

    const streaming = calculateTranscriptionCost({
      model: "muse-voice-transcribe-1.0",
      durationInSeconds: 600,
      mode: "streaming",
    });
    expect(streaming.transcriptionCost).toBeCloseTo(0.03, 9);
  });
});
