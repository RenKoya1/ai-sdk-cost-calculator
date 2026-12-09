import { describe, expect, it } from "vitest";
import {
  allPricing,
  flatPricing,
  getAllSupportedModels,
  getModelPricing,
  getModelPricingByModelId,
} from "./index";

describe("pricing lookup safety and normalization", () => {
  it.each([
    "toString",
    "constructor",
    "valueOf",
    "hasOwnProperty",
    "__proto__",
  ])("ignores Object.prototype key %s", (key) => {
    expect(getModelPricingByModelId(key)).toBeUndefined();
    expect(getModelPricing("openai", key)).toBeUndefined();
    expect(getModelPricing(key, "gpt-4o")).toBeUndefined();
  });

  it("normalizes common suffixes and caches results", () => {
    const base = getModelPricingByModelId("gpt-4o");
    expect(base).toBeDefined();
    expect(getModelPricingByModelId("gpt-4o-latest")).toBe(base);
    expect(getModelPricingByModelId("gpt-4o-2099-01-01")).toBe(base);
    expect(getModelPricingByModelId("gpt-4o-2099-01-01")).toBe(base);
    expect(getModelPricingByModelId("gpt-4o-preview")).toBe(base);
    expect(getModelPricingByModelId("gpt-4o-v1")).toBe(base);
    expect(getModelPricingByModelId("nonexistent-model-xyz")).toBeUndefined();
  });

  it("supports provider aliases in getModelPricing", () => {
    expect(getModelPricing("togetherai", "moonshotai/Kimi-K3")).toBe(
      getModelPricing("together", "moonshotai/Kimi-K3"),
    );
    expect(getModelPricing("zhipu", "glm-5.3-flashx")).toBe(
      getModelPricing("glm", "glm-5.3-flashx"),
    );
    expect(getModelPricing("dashscope", "qwen4-35b-a3b")).toBe(
      getModelPricing("qwen", "qwen4-35b-a3b"),
    );
    expect(getModelPricing("moonshotai", "kimi-k3.1-pro")).toBe(
      getModelPricing("moonshot", "kimi-k3.1-pro"),
    );
  });

  it("returns canonical providers without alias duplicates in getAllSupportedModels", () => {
    const models = getAllSupportedModels();
    const providers = new Set(models.map((m) => m.provider));
    for (const alias of ["togetherai", "zhipu", "z-ai", "dashscope", "alibaba", "moonshotai"]) {
      expect(providers.has(alias)).toBe(false);
    }

    const pairs = new Set(models.map((m) => `${m.provider}:${m.modelId}`));
    expect(pairs.size).toBe(models.length);
    expect(models.length).toBeGreaterThanOrEqual(Object.keys(flatPricing).length);
  });

  it("ensures every pricing record has finite non-negative numeric rates", () => {
    for (const [provider, table] of Object.entries(allPricing)) {
      for (const [modelId, pricing] of Object.entries(table)) {
        for (const [field, value] of Object.entries(pricing)) {
          if (typeof value === "number") {
            expect(
              Number.isFinite(value) && value >= 0,
              `${provider}/${modelId}.${field} = ${value}`,
            ).toBe(true);
          }
        }
      }
    }
  });
});
