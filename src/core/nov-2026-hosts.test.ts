import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { getModelPricing } from "../pricing";

// 100k input (20k cache read), 2k output
const usage: LanguageModelUsage = {
  inputTokens: 100_000, outputTokens: 2000, totalTokens: 102_000,
  inputTokenDetails: { noCacheTokens: 80_000, cacheReadTokens: 20_000, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 2000, reasoningTokens: 0 },
};

describe("November 2026 serverless host updates", () => {
  it.each([
    ["groq", "meta-llama/llama-prompt-guard-2-22m"],
    ["groq", "meta-llama/llama-prompt-guard-2-86m"],
    ["together", "moonshotai/Kimi-K3.1-Pro"],
    ["together", "zai-org/GLM-5.2"],
    ["together", "meta-models/Muse-Spark-Open-816B-A42B"],
    ["together", "meta-models/Muse-Glimmer-30B"],
    ["together", "MiniMaxAI/MiniMax-M3.1-Flash"],
    ["together", "Qwen/Qwen3.7-Max"],
    ["together", "Qwen/Qwen3.7-Plus"],
    ["together", "Qwen/Qwen3.6-Plus"],
    ["together", "Qwen/Qwen3.8-Flash"],
    ["together", "Qwen/Qwen3.5-9B"],
    ["together", "nvidia/NVIDIA-Nemotron-3.5-Super-VL"],
    ["together", "ricursive-ai/Ripple-65B-Preview"],
    ["together", "reflection/Beam-1.0-501B-A23B"],
    ["fireworks", "accounts/fireworks/models/kimi-k3p1-pro"],
    ["fireworks", "accounts/fireworks/models/ember-1"],
    ["fireworks", "accounts/fireworks/models/muse-spark-open"],
    ["fireworks", "accounts/fireworks/models/nemotron-lightning-3p5-30b-a3b"],
  ])("registers %s %s", (provider, id) => {
    expect(getModelPricing(provider, id)).toBeDefined();
  });

  it("bills Together Kimi K3.1 Pro with cache read", () => {
    // 80k*2 + 20k*0.2 + 2k*10 = 0.16 + 0.004 + 0.02
    const r = calculateCost({ model: "moonshotai/Kimi-K3.1-Pro", usage });
    expect(r.totalCost).toBeCloseTo(0.184, 8);
  });

  it("bills Together Qwen3.7-Plus without cache rate at full input", () => {
    // 100k*0.32 + 2k*1.28 = 0.032 + 0.00256
    const r = calculateCost({ model: "Qwen/Qwen3.7-Plus", usage });
    expect(r.totalCost).toBeCloseTo(0.03456, 8);
  });

  it("bills Fireworks Muse Spark Open", () => {
    // 80k*1.25 + 20k*0.15 + 2k*4.25 = 0.1 + 0.003 + 0.0085
    const r = calculateCost({ model: "accounts/fireworks/models/muse-spark-open", usage });
    expect(r.totalCost).toBeCloseTo(0.1115, 8);
  });

  it("bills Fireworks Nemotron 3.5 Lightning", () => {
    // 80k*0.05 + 20k*0.01 + 2k*0.2 = 0.004 + 0.0002 + 0.0004
    const r = calculateCost({ model: "accounts/fireworks/models/nemotron-lightning-3p5-30b-a3b", usage });
    expect(r.totalCost).toBeCloseTo(0.0046, 8);
  });

  it("bills Groq Prompt Guard 2 86M", () => {
    // 100k*0.04 + 2k*0.04 = 0.004 + 0.00008
    const r = calculateCost({ model: "meta-llama/llama-prompt-guard-2-86m", usage });
    expect(r.totalCost).toBeCloseTo(0.00408, 8);
  });
});
