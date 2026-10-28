import { describe, it, expect } from "vitest";
import { calculateVideoCost, createVideoCostTracker } from "./video";

describe("calculateVideoCost", () => {
  it("bills Veo 3 per second ($0.40/s)", () => {
    const cost = calculateVideoCost({
      model: "veo-3.0-generate-001",
      seconds: 8,
    });
    expect(cost.videoGenerationCost).toBeCloseTo(3.2, 9); // 8 * 0.40
    expect(cost.totalCost).toBeCloseTo(3.2, 9);
  });

  it("multiplies by the number of videos (n)", () => {
    const cost = calculateVideoCost({
      model: "veo-2.0-generate-001",
      seconds: 5,
      videos: 4,
    });
    expect(cost.totalCost).toBeCloseTo(7, 9); // 4 * 5 * 0.35
  });

  it("bills Grok Imagine Video 1.5 Lite at its 480p rate ($0.02/s)", () => {
    const cost = calculateVideoCost({ model: "grok-imagine-video-1.5-lite", seconds: 10 });
    expect(cost.totalCost).toBeCloseTo(0.2, 9);
  });

  it("accepts `duration` as an alias for `seconds`", () => {
    const cost = calculateVideoCost({
      model: "veo-3.0-fast-generate-001",
      duration: 10,
    });
    expect(cost.totalCost).toBeCloseTo(1, 9); // 10 * 0.10 (720p rate)
  });

  it("uses flat per-video pricing when no per-second rate", () => {
    const cost = calculateVideoCost({
      model: "custom",
      videos: 3,
      customPricing: {
        inputPer1MTokens: 0,
        outputPer1MTokens: 0,
        videoGenerationPerVideo: 0.5,
      },
    });
    expect(cost.totalCost).toBeCloseTo(1.5, 9); // 3 * 0.5
  });

  it("applies a cost multiplier", () => {
    const cost = calculateVideoCost({
      model: "veo-2.0-generate-001",
      seconds: 10,
      costMultiplier: 2,
    });
    expect(cost.totalCost).toBeCloseTo(7, 9); // 10 * 0.35 * 2
  });

  it("zero duration costs nothing for per-second models", () => {
    expect(
      calculateVideoCost({ model: "veo-3.0-generate-001", seconds: 0 })
        .totalCost,
    ).toBe(0);
  });
});

describe("createVideoCostTracker", () => {
  it("accumulates cost, video count, and request count", () => {
    const tracker = createVideoCostTracker({ model: "veo-3.0-generate-001" });
    tracker.addVideo({ seconds: 8 });
    tracker.addVideo({ seconds: 4, videos: 2 });
    expect(tracker.getTotalVideos()).toBe(3);
    expect(tracker.getRequestCount()).toBe(2);
    expect(tracker.getTotalCost().totalCost).toBeCloseTo(6.4, 6); // 3.2 + 2*4*0.4
  });
});
