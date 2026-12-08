import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import { calculateCost } from "./calculator";
import { getModelPricing, groqPricing, openrouterPricing } from "../pricing";

// 100k input (20k cache read), 2k output
const usage: LanguageModelUsage = {
  inputTokens: 100_000, outputTokens: 2000, totalTokens: 102_000,
  inputTokenDetails: { noCacheTokens: 80_000, cacheReadTokens: 20_000, cacheWriteTokens: 0 },
  outputTokenDetails: { textTokens: 2000, reasoningTokens: 0 },
};

describe("December 2026 host and OpenRouter updates", () => {
  it.each([
    ["openrouter", "meta/muse-wonder"],
    ["openrouter", "meta/muse-spark-1.3"],
    ["openrouter", "meta/muse-spark-1.3-contributor"],
    ["openrouter", "meta/muse-spark-1.2"],
    ["openrouter", "meta/muse-spark-1.2-contributor"],
    ["openrouter", "meta/muse-spark-1.1"],
    ["openrouter", "meta/muse-spark-open"],
    ["openrouter", "meta/muse-glimmer-30b"],
    ["openrouter", "google/gemini-nano-banana-3"],
    ["openrouter", "z-ai/glm-5.4"],
    ["openrouter", "qwen/qwen4-35b-a3b"],
    ["openrouter", "minimax/minimax-m4"],
    ["openrouter", "amazon/ergo-1.0"],
    ["openrouter", "stepfun/step-5"],
    ["openrouter", "xiaomi/mimo-v2.6-flash-mopd"],
    ["openrouter", "inclusionai/ling-3.2-air"],
    ["openrouter", "inclusionai/lingsante-3.1-air-vl"],
    ["openrouter", "thinkingmachines/inkling-2-mini"],
    ["openrouter", "mistralai/pixtral-large-2502"],
    ["together", "elorian-labs/glimpse-1.0"],
    ["together", "thinkingmachines/Inkling-2-Small"],
    ["together", "Qwen/Qwen4-Max"],
    ["together", "tencent/Hy4"],
    ["together", "deepseek-ai/DeepSeek-V4.1-Flash-1017-fast"],
    ["together", "stepfun-ai/Step-5"],
    ["fireworks", "accounts/fireworks/models/qwen4-max"],
    ["fireworks", "accounts/fireworks/models/hy4-flash"],
    ["fireworks", "accounts/fireworks/models/inkling-2-mini"],
    ["fireworks", "accounts/fireworks/models/inkling-2-small"],
    ["fireworks", "accounts/fireworks/models/ultramarine-1-flash-us"],
    ["fireworks", "accounts/fireworks/models/rune"],
  ])("registers %s %s", (provider, id) => {
    expect(getModelPricing(provider, id)).toBeDefined();
  });

  it("bills Groq GPT-OSS at the December rates", () => {
    expect(groqPricing["openai/gpt-oss-120b"]).toMatchObject({
      inputPer1MTokens: 0.33, outputPer1MTokens: 0.71, cacheReadPer1MTokens: 0.17,
    });
    expect(groqPricing["openai/gpt-oss-20b"]).toMatchObject({
      inputPer1MTokens: 0.17, outputPer1MTokens: 0.36, cacheReadPer1MTokens: 0.09,
    });
    expect(groqPricing["openai/gpt-oss-safeguard-20b"]).toMatchObject({
      inputPer1MTokens: 0.17, outputPer1MTokens: 0.36, cacheReadPer1MTokens: 0.09,
    });
  });

  it("bills OpenRouter Gemini 4 Carbon and Argon at the doubled rates", () => {
    for (const id of ["google/gemini-4-carbon", "google/gemini-4-argon"]) {
      expect(openrouterPricing[id], id).toMatchObject({
        inputPer1MTokens: 4, outputPer1MTokens: 20, cacheReadPer1MTokens: 0.2,
        cacheWritePer1MTokens: 0.375, reasoningPer1MTokens: 20,
      });
    }
  });

  it("bills OpenRouter Tencent Hy4 Flash at the post-launch rate", () => {
    // 80k*0.07 + 20k*0.003 + 2k*0.281
    const r = calculateCost({ model: "tencent/hy4-flash", usage });
    expect(r.totalCost).toBeCloseTo(0.0056 + 0.00006 + 0.000562, 9);
  });

  it("bills OpenRouter Muse Wonder with the Meta endpoint web search fee", () => {
    // 80k*4 + 20k*0.2 + 2k*20 + 2 searches * 2.5/1k
    const r = calculateCost({ model: "meta/muse-wonder", usage, webSearchRequests: 2 });
    expect(r.totalCost).toBeCloseTo(0.32 + 0.004 + 0.04 + 0.005, 9);
  });

  it("bills Fireworks Rune on input only", () => {
    // 80k*0.042 + 20k*0.0084; output is free
    const r = calculateCost({ model: "accounts/fireworks/models/rune", usage });
    expect(r.outputCost).toBe(0);
    expect(r.totalCost).toBeCloseTo(0.00336 + 0.000168, 9);
  });

  it("adds the Together Ripple 65B cache read rate", () => {
    expect(getModelPricing("together", "ricursive-ai/Ripple-65B-Preview")?.cacheReadPer1MTokens).toBe(0.02);
  });
});
