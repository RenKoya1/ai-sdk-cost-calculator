import type { LanguageModelUsage } from "ai";
import { describe, expect, it } from "vitest";
import {
  anthropicPricing,
  googlePricing,
  groqPricing,
  moonshotPricing,
  openaiPricing,
  perplexityPricing,
  xaiPricing,
} from "../pricing";
import { calculateCost } from "./calculator";

const zeroUsage: LanguageModelUsage = {
  inputTokens: 0,
  outputTokens: 0,
  totalTokens: 0,
  inputTokenDetails: {
    noCacheTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
  },
  outputTokenDetails: { textTokens: 0, reasoningTokens: 0 },
};

describe("native web-search pricing", () => {
  it.each([
    ["gpt-6-astra", 0.01],
    ["gpt-6-sol", 0.01],
    ["gpt-6-luna", 0.01],
    ["gemini-3.8-flash", 0.014],
    ["gemini-3.5-flash-lite", 0.014],
    ["gpt-5.6-luna", 0.01],
    ["claude-haiku-4-5", 0.01],
  ])("bills one native search for %s", (model, expectedCost) => {
    const cost = calculateCost({
      model,
      usage: zeroUsage,
      webSearchRequests: 1,
    });

    expect(cost.webSearchCost).toBe(expectedCost);
    expect(cost.totalCost).toBe(expectedCost);
  });

  it("bills Grok 4.3 Web and X searches independently", () => {
    const cost = calculateCost({
      model: "grok-4.3",
      usage: zeroUsage,
      webSearchRequests: 1,
      xSearchRequests: 1,
    });

    expect(cost.webSearchCost).toBe(0.005);
    expect(cost.xSearchCost).toBe(0.005);
    expect(cost.totalCost).toBe(0.01);
  });

  it("keeps legacy non-reasoning OpenAI search-preview pricing", () => {
    const cost = calculateCost({
      model: "gpt-4o-search-preview",
      usage: zeroUsage,
      webSearchRequests: 1,
    });

    expect(cost.webSearchCost).toBe(0.025);
  });

  it("applies the fixed 8k search-content tokens only to OpenAI mini models", () => {
    const mini = calculateCost({
      model: "gpt-4.1-mini",
      usage: zeroUsage,
      webSearchRequests: 1,
    });
    const nano = calculateCost({
      model: "gpt-4.1-nano",
      usage: zeroUsage,
      webSearchRequests: 1,
    });

    expect(mini.webSearchCost).toBe(0.0132);
    expect(nano.webSearchCost).toBe(0.01);
  });

  it("covers every Claude model in the native Anthropic table", () => {
    for (const [model, pricing] of Object.entries(anthropicPricing)) {
      expect(pricing.webSearchPer1kRequests, model).toBe(10);
    }
  });

  it("covers every verified native-search OpenAI model", () => {
    const searchableModels = Object.entries(openaiPricing).filter(
      ([, pricing]) => pricing.webSearchPer1kRequests !== undefined,
    );

    expect(searchableModels).toHaveLength(48);
    for (const [model, pricing] of searchableModels) {
      const expectedRate = model.endsWith("search-preview") ? 25 : 10;
      expect(pricing.webSearchPer1kRequests, model).toBe(expectedRate);
    }
  });

  it("covers every xAI model that exposes server-side search", () => {
    const searchableModels = Object.entries(xaiPricing).filter(
      ([, pricing]) => pricing.xSearchPer1kPosts !== undefined,
    );

    expect(searchableModels).toHaveLength(32);
    for (const [model, pricing] of searchableModels) {
      expect(pricing.webSearchPer1kRequests, model).toBe(5);
      expect(pricing.xSearchPer1kPosts, model).toBe(5);
      expect(pricing.xSearchPer1kUserProfiles, model).toBe(10);
      expect(pricing.documentSearchPer1kRequests, model).toBe(2.5);
      expect(pricing.collectionsSearchPer1kRequests, model).toBe(2.5);
    }
  });

  it("includes Google Search pricing for every Robotics ER model", () => {
    for (const model of [
      "gemini-robotics-er-2-preview",
      "gemini-robotics-er-2-streaming-preview",
      "gemini-robotics-er-1.6-preview",
    ]) {
      expect(googlePricing[model].webSearchPer1kRequests, model).toBe(14);
    }

    const searchableModels = Object.entries(googlePricing).filter(
      ([, pricing]) => pricing.webSearchPer1kRequests !== undefined,
    );
    expect(searchableModels).toHaveLength(42);
    for (const [model, pricing] of searchableModels) {
      expect([14, 35], model).toContain(pricing.webSearchPer1kRequests);
    }
  });

  it("records Groq GPT-OSS browser search as explicitly free during beta", () => {
    expect(groqPricing["openai/gpt-oss-20b"].webSearchPer1kRequests).toBe(0);
    expect(groqPricing["openai/gpt-oss-120b"].webSearchPer1kRequests).toBe(0);
  });

  it("keeps native Moonshot and Perplexity search defaults populated", () => {
    const moonshotModels = Object.entries(moonshotPricing).filter(
      ([, pricing]) => pricing.webSearchPer1kRequests !== undefined,
    );
    expect(moonshotModels).toHaveLength(7);
    for (const [model, pricing] of moonshotModels) {
      expect(pricing.webSearchPer1kRequests, model).toBe(5);
    }

    const perplexityModels = Object.entries(perplexityPricing).filter(
      ([model, pricing]) =>
        pricing.webSearchPer1kRequests !== undefined && !model.startsWith("pplx-decider"),
    );
    expect(perplexityModels).toHaveLength(6);
    // Decisions API grounding is $0.001 per search.
    expect(perplexityPricing["pplx-decider-v1.3"].webSearchPer1kRequests).toBe(1);
    expect(perplexityPricing["pplx-decider-flash-v1.3"].webSearchPer1kRequests).toBe(1);
    for (const [model, pricing] of perplexityModels) {
      expect([5, 6], model).toContain(pricing.webSearchPer1kRequests);
    }

    for (const model of ["kimi-k3", "kimi-k2.7-code", "kimi-k2.6", "kimi-k2.5"]) {
      expect(moonshotPricing[model].webSearchPer1kRequests, model).toBe(5);
    }

    for (const [model, pricing] of Object.entries(perplexityPricing)) {
      if (!model.startsWith("pplx-embed")) {
        expect(pricing.webSearchPer1kRequests, model).toBeDefined();
      }
    }
  });
});
