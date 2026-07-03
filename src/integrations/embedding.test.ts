import { describe, it, expect } from "vitest";
import {
  calculateEmbeddingCost,
  getEmbeddingCost,
  createEmbeddingCostTracker,
} from "./embedding";

describe("calculateEmbeddingCost", () => {
  it("charges input-only at the model rate ($0.02/1M for 3-small)", () => {
    const cost = calculateEmbeddingCost({
      model: "text-embedding-3-small",
      usage: { tokens: 1_000_000 },
    });
    expect(cost.inputCost).toBeCloseTo(0.02, 9);
    expect(cost.outputCost).toBe(0);
    expect(cost.totalCost).toBeCloseTo(0.02, 9);
  });

  it("accepts a bare token count", () => {
    const cost = calculateEmbeddingCost({
      model: "text-embedding-3-large",
      usage: 2_000_000,
    });
    expect(cost.totalCost).toBeCloseTo(0.26, 9); // 2M * 0.13/1M
  });

  it("makes previously-unreachable embedding pricing produce a cost", () => {
    // gemini-embedding-2 ($0.20/1M) returned $0 through calculateCost because
    // EmbeddingModelUsage has no inputTokens field. It must now be non-zero.
    const cost = calculateEmbeddingCost({
      model: "gemini-embedding-2",
      usage: { tokens: 500_000 },
    });
    expect(cost.totalCost).toBeCloseTo(0.1, 9); // 500k * 0.20/1M
  });

  it("applies a cost multiplier", () => {
    const cost = calculateEmbeddingCost({
      model: "text-embedding-3-small",
      usage: 1_000_000,
      costMultiplier: 2,
    });
    expect(cost.totalCost).toBeCloseTo(0.04, 9);
  });

  it("clamps missing/negative token counts to zero", () => {
    expect(
      calculateEmbeddingCost({ model: "text-embedding-3-small", usage: -5 })
        .totalCost,
    ).toBe(0);
    expect(
      getEmbeddingCost("text-embedding-3-small", { tokens: 0 }).totalCost,
    ).toBe(0);
  });
});

describe("createEmbeddingCostTracker", () => {
  it("accumulates cost, tokens, and event count across calls", () => {
    const tracker = createEmbeddingCostTracker({
      model: "text-embedding-3-small",
    });
    tracker.addUsage({ tokens: 1_000_000 });
    tracker.addUsage(500_000);

    expect(tracker.getTotalTokens()).toBe(1_500_000);
    expect(tracker.getEventCount()).toBe(2);
    expect(tracker.getTotalCost().totalCost).toBeCloseTo(0.03, 9);
  });

  it("resets state", () => {
    const tracker = createEmbeddingCostTracker({
      model: "text-embedding-3-large",
    });
    tracker.addUsage(1_000_000);
    tracker.reset();
    expect(tracker.getTotalTokens()).toBe(0);
    expect(tracker.getEventCount()).toBe(0);
    expect(tracker.getTotalCost().totalCost).toBe(0);
  });
});
