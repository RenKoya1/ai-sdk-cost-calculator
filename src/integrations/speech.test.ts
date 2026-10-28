import { describe, it, expect } from "vitest";
import { calculateSpeechCost, createSpeechCostTracker } from "./speech";

describe("calculateSpeechCost", () => {
  it("bills tts-1 per input character ($15/1M chars)", () => {
    const text = "a".repeat(1000); // 1000 chars
    const cost = calculateSpeechCost({ model: "tts-1", text });
    expect(cost.speechCost).toBeCloseTo(0.015, 9); // 1000 * 15/1M
    expect(cost.totalCost).toBeCloseTo(0.015, 9);
  });

  it("bills grok-tts per input character ($15/1M chars)", () => {
    const cost = calculateSpeechCost({ model: "grok-tts", characters: 2000 });
    expect(cost.speechCost).toBeCloseTo(0.03, 9);
    expect(cost.totalCost).toBeCloseTo(0.03, 9);
  });

  it("uses explicit characters over text.length", () => {
    const cost = calculateSpeechCost({
      model: "tts-1-hd",
      text: "short",
      characters: 1_000_000,
    });
    expect(cost.speechCost).toBeCloseTo(30, 9); // 1M * 30/1M
  });

  it("bills token-based TTS (gpt-4o-mini-tts) on text-in + audio-out", () => {
    const cost = calculateSpeechCost({
      model: "gpt-4o-mini-tts",
      textTokens: 1_000_000, // $0.60/1M
      audioTokens: 1_000_000, // $12/1M
    });
    expect(cost.inputCost).toBeCloseTo(0.6, 9);
    expect(cost.audioOutputCost).toBeCloseTo(12, 9);
    expect(cost.totalCost).toBeCloseTo(12.6, 9);
  });

  it("applies a cost multiplier", () => {
    const cost = calculateSpeechCost({
      model: "tts-1",
      characters: 1_000_000,
      costMultiplier: 2,
    });
    expect(cost.totalCost).toBeCloseTo(30, 9); // 15 * 2
  });

  it("empty text costs nothing", () => {
    expect(calculateSpeechCost({ model: "tts-1", text: "" }).totalCost).toBe(0);
  });
});

describe("createSpeechCostTracker", () => {
  it("accumulates cost, characters, and request count", () => {
    const tracker = createSpeechCostTracker({ model: "tts-1" });
    tracker.addSpeech({ characters: 1_000_000 });
    tracker.addSpeech({ text: "a".repeat(1000) });
    expect(tracker.getTotalCharacters()).toBe(1_001_000);
    expect(tracker.getRequestCount()).toBe(2);
    expect(tracker.getTotalCost().totalCost).toBeCloseTo(15.015, 6);
  });
});
