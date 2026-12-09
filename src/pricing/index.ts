// Re-export types and pricing from modular files
export type {
  ModelPricing,
  ProviderPricing,
  ImageGenerationPricing,
  PricingSchedule,
  PricingScheduleWindow,
} from "./types";
export { applyPricingSchedule, type PricingAtOptions } from "./schedule";

export { openaiPricing } from "./providers/openai";
export { anthropicPricing } from "./providers/anthropic";
export { googlePricing } from "./providers/google";
export { xaiPricing } from "./providers/xai";
export { deepseekPricing } from "./providers/deepseek";
export { perplexityPricing } from "./providers/perplexity";
export { mistralPricing } from "./providers/mistral";
export { groqPricing } from "./providers/groq";
export { cerebrasPricing } from "./providers/cerebras";
export { coherePricing } from "./providers/cohere";
export { togetherPricing } from "./providers/together";
export { fireworksPricing } from "./providers/fireworks";
export { openrouterPricing } from "./providers/openrouter";
export { glmPricing } from "./providers/glm";
export { qwenPricing } from "./providers/qwen";
export { moonshotPricing } from "./providers/moonshot";
export { metaPricing } from "./providers/meta";

import { openaiPricing } from "./providers/openai";
import { anthropicPricing } from "./providers/anthropic";
import { googlePricing } from "./providers/google";
import { xaiPricing } from "./providers/xai";
import { deepseekPricing } from "./providers/deepseek";
import { perplexityPricing } from "./providers/perplexity";
import { mistralPricing } from "./providers/mistral";
import { groqPricing } from "./providers/groq";
import { cerebrasPricing } from "./providers/cerebras";
import { coherePricing } from "./providers/cohere";
import { togetherPricing } from "./providers/together";
import { fireworksPricing } from "./providers/fireworks";
import { openrouterPricing } from "./providers/openrouter";
import { glmPricing } from "./providers/glm";
import { qwenPricing } from "./providers/qwen";
import { moonshotPricing } from "./providers/moonshot";
import { metaPricing } from "./providers/meta";
import type { LanguageModel } from "ai";
import { getModelId } from "../shared/model";
import { applyPricingSchedule, type PricingAtOptions } from "./schedule";
import type { ModelPricing, ProviderPricing } from "./types";

function deepFreeze<T>(value: T, seen = new WeakSet<object>()): T {
  if (value === null || typeof value !== "object") return value;
  const obj = value as unknown as object;
  if (seen.has(obj) || Object.isFrozen(obj)) return value;
  seen.add(obj);
  for (const key of Object.keys(obj)) {
    deepFreeze((obj as Record<string, unknown>)[key], seen);
  }
  return Object.freeze(value);
}

// Canonical provider registry (OpenRouter last so namespaced IDs never shadow native IDs).
const CANONICAL_PROVIDERS: ReadonlyArray<readonly [string, ProviderPricing]> = [
  ["openai", deepFreeze(openaiPricing)],
  ["anthropic", deepFreeze(anthropicPricing)],
  ["google", deepFreeze(googlePricing)],
  ["xai", deepFreeze(xaiPricing)],
  ["deepseek", deepFreeze(deepseekPricing)],
  ["perplexity", deepFreeze(perplexityPricing)],
  ["mistral", deepFreeze(mistralPricing)],
  ["groq", deepFreeze(groqPricing)],
  ["cerebras", deepFreeze(cerebrasPricing)],
  ["cohere", deepFreeze(coherePricing)],
  ["together", deepFreeze(togetherPricing)],
  ["fireworks", deepFreeze(fireworksPricing)],
  ["glm", deepFreeze(glmPricing)],
  ["qwen", deepFreeze(qwenPricing)],
  ["moonshot", deepFreeze(moonshotPricing)],
  ["meta", deepFreeze(metaPricing)],
  ["openrouter", deepFreeze(openrouterPricing)],
];

// Provider name to pricing map (includes common aliases for getModelPricing)
export const allPricing: Record<string, ProviderPricing> = Object.freeze({
  openai: openaiPricing,
  anthropic: anthropicPricing,
  google: googlePricing,
  xai: xaiPricing,
  deepseek: deepseekPricing,
  perplexity: perplexityPricing,
  mistral: mistralPricing,
  groq: groqPricing,
  cerebras: cerebrasPricing,
  cohere: coherePricing,
  togetherai: togetherPricing,
  together: togetherPricing,
  fireworks: fireworksPricing,
  openrouter: openrouterPricing,
  glm: glmPricing,
  zhipu: glmPricing,
  "z-ai": glmPricing,
  qwen: qwenPricing,
  dashscope: qwenPricing,
  alibaba: qwenPricing,
  moonshot: moonshotPricing,
  moonshotai: moonshotPricing,
  meta: metaPricing,
});

// Combined flat pricing for all models. OpenRouter spread LAST so its
// namespaced IDs (e.g., "anthropic/claude-...") never shadow native IDs.
export const flatPricing: ProviderPricing = Object.freeze({
  ...openaiPricing,
  ...anthropicPricing,
  ...googlePricing,
  ...xaiPricing,
  ...deepseekPricing,
  ...perplexityPricing,
  ...mistralPricing,
  ...groqPricing,
  ...cerebrasPricing,
  ...coherePricing,
  ...togetherPricing,
  ...fireworksPricing,
  ...glmPricing,
  ...qwenPricing,
  ...moonshotPricing,
  ...metaPricing,
  ...openrouterPricing,
});

const DATE_VERSION_PATTERN = /-\d{4}-?\d{2}-?\d{2}$/;
const VERSION_PATTERN = /-v?\d+$/;
const MAX_MODEL_ID_LENGTH = 256;
const MAX_NORMALIZED_CACHE_SIZE = 512;
const normalizedPricingCache = new Map<string, ModelPricing | undefined>();

function getOwn<T>(record: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

export function getModelPricing(
  provider: string,
  modelId: string,
): ModelPricing | undefined {
  if (typeof provider !== "string" || typeof modelId !== "string") {
    return undefined;
  }
  const providerPricing = getOwn(allPricing, provider.toLowerCase());
  if (!providerPricing) return undefined;
  return getOwn(providerPricing, modelId);
}

/**
 * Resolve normalized fallbacks when an exact model ID is not in `flatPricing`.
 * Examples:
 * - claude-3-7-sonnet-latest -> claude-3-7-sonnet
 * - gemini-2.5-flash-preview -> gemini-2.5-flash
 * - gpt-4o-2024-11-20 -> gpt-4o
 */
function lookupNormalizedModelId(modelId: string): ModelPricing | undefined {
  if (modelId.endsWith("-latest")) {
    const found = getOwn(flatPricing, modelId.slice(0, -7));
    if (found) return found;
  }

  if (modelId.endsWith("-preview")) {
    const found = getOwn(flatPricing, modelId.slice(0, -8));
    if (found) return found;
  }

  if (DATE_VERSION_PATTERN.test(modelId)) {
    const found = getOwn(flatPricing, modelId.replace(DATE_VERSION_PATTERN, ""));
    if (found) return found;
  }

  if (VERSION_PATTERN.test(modelId)) {
    const found = getOwn(flatPricing, modelId.replace(VERSION_PATTERN, ""));
    if (found) return found;
  }

  return undefined;
}

export function getModelPricingByModelId(
  modelId: string,
): ModelPricing | undefined {
  if (typeof modelId !== "string" || modelId.length === 0 || modelId.length > MAX_MODEL_ID_LENGTH) {
    return undefined;
  }
  const exact = getOwn(flatPricing, modelId);
  if (exact) return exact;

  if (normalizedPricingCache.has(modelId)) {
    return normalizedPricingCache.get(modelId);
  }

  const resolved = lookupNormalizedModelId(modelId);
  if (normalizedPricingCache.size >= MAX_NORMALIZED_CACHE_SIZE) {
    normalizedPricingCache.clear();
  }
  normalizedPricingCache.set(modelId, resolved);
  return resolved;
}

/** Resolve pricing for a model ID or throw a consistent error if unknown. */
export function resolvePricingOrThrow(
  modelId: string,
  customPricing?: ModelPricing,
): ModelPricing {
  const pricing = customPricing ?? getModelPricingByModelId(modelId);
  if (!pricing) {
    throw new Error(
      `Unknown model: ${modelId}. Use customPricing option or add the model to pricing/providers`,
    );
  }
  return pricing;
}

/**
 * Look up a model's pricing and resolve its time-of-use schedule at `date`
 * (default: now). Pass the request's send time and use the result as
 * `customPricing`. Returns undefined for unknown models.
 *
 * @example
 * ```typescript
 * const sentAt = new Date();
 * const result = await generateText({ model: deepseek("deepseek-flash"), prompt });
 * const cost = calculateCost({
 *   model: "deepseek-flash",
 *   usage: result.usage,
 *   customPricing: pricingAt("deepseek-flash", sentAt),
 * });
 * ```
 */
export function pricingAt(
  model: LanguageModel | string,
  date: Date = new Date(),
  options?: PricingAtOptions,
): ModelPricing | undefined {
  const pricing = getModelPricingByModelId(getModelId(model));
  return pricing && applyPricingSchedule(pricing, date, options);
}

export function getAllSupportedModels(): {
  provider: string;
  modelId: string;
}[] {
  const models: { provider: string; modelId: string }[] = [];
  for (const [provider, pricing] of CANONICAL_PROVIDERS) {
    for (const modelId of Object.keys(pricing)) {
      models.push({ provider, modelId });
    }
  }
  return models;
}

export type Provider = keyof typeof allPricing;
