import { describe, it, expect } from "vitest";
import {
  calculateTranscriptionCost,
  createTranscriptionCostTracker,
} from "./transcription";

describe("calculateTranscriptionCost", () => {
  it("bills whisper-1 per minute from durationInSeconds ($0.006/min)", () => {
    const cost = calculateTranscriptionCost({
      model: "whisper-1",
      durationInSeconds: 600, // 10 minutes
    });
    expect(cost.transcriptionCost).toBeCloseTo(0.06, 9); // 10 * 0.006
    expect(cost.totalCost).toBeCloseTo(0.06, 9);
  });

  it("uses explicit minutes over durationInSeconds", () => {
    const cost = calculateTranscriptionCost({
      model: "whisper-1",
      durationInSeconds: 30,
      minutes: 5,
    });
    expect(cost.transcriptionCost).toBeCloseTo(0.03, 9); // 5 * 0.006
  });

  it("bills token-based STT (gpt-4o-transcribe) on audio-in + text-out", () => {
    const cost = calculateTranscriptionCost({
      model: "gpt-4o-transcribe",
      audioTokens: 1_000_000, // $6/1M
      textTokens: 1_000_000, // $10/1M
    });
    expect(cost.audioInputCost).toBeCloseTo(6, 9);
    expect(cost.outputCost).toBeCloseTo(10, 9);
    expect(cost.totalCost).toBeCloseTo(16, 9);
  });

  it("prices Groq whisper-large-v3-turbo per minute", () => {
    const cost = calculateTranscriptionCost({
      model: "whisper-large-v3-turbo",
      minutes: 60, // 1 hour
    });
    expect(cost.totalCost).toBeCloseTo(0.04, 6); // $0.04/hour
  });

  it("zero duration costs nothing", () => {
    expect(
      calculateTranscriptionCost({ model: "whisper-1", durationInSeconds: 0 })
        .totalCost,
    ).toBe(0);
  });
});

describe("createTranscriptionCostTracker", () => {
  it("accumulates cost, minutes, and request count", () => {
    const tracker = createTranscriptionCostTracker({ model: "whisper-1" });
    tracker.addTranscription({ durationInSeconds: 600 }); // 10 min
    tracker.addTranscription({ minutes: 5 });
    expect(tracker.getTotalMinutes()).toBeCloseTo(15, 9);
    expect(tracker.getRequestCount()).toBe(2);
    expect(tracker.getTotalCost().totalCost).toBeCloseTo(0.09, 9); // 15 * 0.006
  });
});
