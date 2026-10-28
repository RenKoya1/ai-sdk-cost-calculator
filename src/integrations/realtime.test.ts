import { describe, it, expect } from "vitest";
import {
  calculateRealtimeCost,
  createRealtimeCostTracker,
} from "./realtime";
import { formatCostBreakdown } from "../core/calculator";

const MODEL = "gemini-3.1-flash-live-preview";

describe("duration-based voice models", () => {
  it.each([
    [{ inputAudioTokens: 1000 }, "audioInputMinutes"],
    [{ outputAudioTokens: 1000 }, "audioOutputMinutes"],
    [{ inputTextTokens: 1000 }, "inputTextMessages"],
  ] as const)("requires billed units for token-only voice usage %j", (usage, field) => {
    expect(() => calculateRealtimeCost({ model: "grok-voice-think-fast-2.0", usage }))
      .toThrow(`requires ${field}`);
  });
  it("prices GPT-Live by session seconds without rounding to whole minutes", () => {
    const cost = calculateRealtimeCost({ model: "gpt-live-1", usage: { sessionDurationSeconds: 90 } });
    expect(cost.sessionCost).toBe(0.075);
    expect(cost.totalCost).toBe(0.075);
    expect(formatCostBreakdown(cost)).toContain("Session:");
    expect(() => calculateRealtimeCost({ model: "gpt-live-1", usage: {} }))
      .toThrow("requires sessionDurationSeconds");
  });

  it("accumulates duration deltas and applies multipliers", () => {
    const tracker = createRealtimeCostTracker({ model: "gpt-live-1", costMultiplier: 2 });
    tracker.addUsage({ sessionDurationSeconds: 30 });
    tracker.addUsage({ sessionDurationSeconds: 60 });
    expect(tracker.getTotalCost().sessionCost).toBeCloseTo(0.15, 9);
    expect(tracker.getTotalCost().totalCost).toBeCloseTo(0.15, 9);
    expect(tracker.getTotalUsage().sessionDurationSeconds).toBe(90);
    tracker.reset();
    expect(tracker.getTotalCost().totalCost).toBe(0);
    expect(tracker.getTotalUsage().sessionDurationSeconds).toBe(0);
  });

  it.each(["grok-voice-3.0", "grok-voice-2.0", "grok-voice-think-fast-2.0", "grok-voice-latest", "grok-voice"])(
    "prices %s from audio duration and billable text events", (model) => {
      expect(calculateRealtimeCost({ model, usage: {
        inputAudioMinutes: 2, outputAudioMinutes: 1, inputTextMessages: 3,
        inputTextTokens: 1000, outputTextTokens: 2000,
      } })).toMatchObject({ inputCost: 0.012, outputCost: 0,
        audioInputCost: 0.16, audioOutputCost: 0.08, totalCost: 0.252 });
    },
  );
});
// Rates: text in $0.75, audio in $3, image/video in $1, text out $4.5, audio out $12.
// Per-minute: audio in $0.005, image/video in $0.002, audio out $0.018.

describe("calculateRealtimeCost — token billing", () => {
  it("splits text and audio input/output at their own rates", () => {
    const cost = calculateRealtimeCost({
      model: MODEL,
      usage: {
        inputTextTokens: 1000,
        inputAudioTokens: 2000,
        outputTextTokens: 500,
        outputAudioTokens: 1000,
      },
    });

    expect(cost.inputCost).toBeCloseTo(0.00075, 9); // 1000 * 0.75/1M
    expect(cost.audioInputCost).toBeCloseTo(0.006, 9); // 2000 * 3/1M
    expect(cost.outputCost).toBeCloseTo(0.00225, 9); // 500 * 4.5/1M
    expect(cost.audioOutputCost).toBeCloseTo(0.012, 9); // 1000 * 12/1M
    expect(cost.totalCost).toBeCloseTo(0.02100, 9);
  });

  it("prices image and video input at the modality rate, not the text rate", () => {
    const cost = calculateRealtimeCost({
      model: MODEL,
      usage: {
        inputTextTokens: 1000,
        inputImageTokens: 1000,
        inputVideoTokens: 1000,
      },
    });

    expect(cost.inputCost).toBeCloseTo(0.00075, 9); // only the text tokens
    expect(cost.imageInputCost).toBeCloseTo(0.001, 9); // 1000 * 1/1M
    expect(cost.videoInputCost).toBeCloseTo(0.001, 9); // 1000 * 1/1M
  });

  it("bills cached input at the cache-read rate", () => {
    const cost = calculateRealtimeCost({
      model: MODEL,
      usage: { inputCachedTokens: 1_000_000 },
    });
    // gemini-3.1-flash-live-preview has no explicit cacheRead rate → falls back
    // to input rate ($0.75).
    expect(cost.cacheReadCost).toBeCloseTo(0.75, 6);
  });
});

describe("calculateRealtimeCost — per-minute billing", () => {
  it("bills audio by the minute when minutes are supplied", () => {
    const cost = calculateRealtimeCost({
      model: MODEL,
      usage: {
        inputAudioTokens: 100_000,
        inputAudioMinutes: 10,
        outputAudioTokens: 50_000,
        outputAudioMinutes: 5,
      },
    });

    expect(cost.audioInputCost).toBeCloseTo(0.05, 9); // 10 min * $0.005
    expect(cost.audioOutputCost).toBeCloseTo(0.09, 9); // 5 min * $0.018
    // audio tokens are excluded from the text charge, so no text cost
    expect(cost.inputCost).toBe(0);
    expect(cost.outputCost).toBe(0);
  });

  it("bills image/video input by the minute", () => {
    const cost = calculateRealtimeCost({
      model: MODEL,
      usage: {
        inputImageTokens: 10_000,
        inputImageMinutes: 3,
        inputVideoTokens: 10_000,
        inputVideoMinutes: 2,
      },
    });

    expect(cost.imageInputCost).toBeCloseTo(0.006, 9); // 3 min * $0.002
    expect(cost.videoInputCost).toBeCloseTo(0.004, 9); // 2 min * $0.002
  });
});

describe("calculateRealtimeCost — grounding + multiplier", () => {
  it("bills Google Search grounding requests", () => {
    const cost = calculateRealtimeCost({
      model: MODEL,
      usage: { inputTextTokens: 1000 },
      webSearchRequests: 2000, // $14 / 1k
    });
    expect(cost.webSearchCost).toBeCloseTo(28, 6);
  });

  it("applies a cost multiplier", () => {
    const cost = calculateRealtimeCost({
      model: MODEL,
      usage: { inputAudioTokens: 2000 },
      costMultiplier: 2,
    });
    expect(cost.audioInputCost).toBeCloseTo(0.012, 9); // 0.006 * 2
  });
});

describe("createRealtimeCostTracker", () => {
  it("accumulates cost and usage across events", () => {
    const tracker = createRealtimeCostTracker({ model: MODEL });

    tracker.addUsage({ inputAudioTokens: 2000, outputAudioTokens: 1000 });
    tracker.addUsage({ inputAudioTokens: 2000, outputAudioTokens: 1000 });

    const total = tracker.getTotalCost();
    expect(total.audioInputCost).toBeCloseTo(0.012, 9); // 2 * 0.006
    expect(total.audioOutputCost).toBeCloseTo(0.024, 9); // 2 * 0.012
    expect(tracker.getEventCount()).toBe(2);

    const usage = tracker.getTotalUsage();
    expect(usage.inputAudioTokens).toBe(4000);
    expect(usage.outputAudioTokens).toBe(2000);

    tracker.reset();
    expect(tracker.getEventCount()).toBe(0);
    expect(tracker.getTotalCost().totalCost).toBe(0);
  });
});
