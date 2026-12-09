import type {
  EmbeddingModelUsage,
  LanguageModel,
  LanguageModelUsage,
} from "ai";
import { calculateCost } from "../core/calculator";
import type { CostBreakdown } from "../core/types";
import { getModelPricingByModelId, type ModelPricing } from "../pricing";
import {
  addCostInPlace,
  emptyCostBreakdown,
  multiplyCostBreakdown,
  roundCostBreakdown,
} from "../shared/cost";
import { getModelId } from "../shared/model";

/**
 * Usage from an AI SDK `embed` / `embedMany` call. AI SDK 7 reports embedding
 * usage as `{ tokens: number }` (see `EmbeddingModelUsage`) — a single token
 * count with no output/cache split. This helper also accepts a bare number so
 * callers can pass a raw token count directly.
 */
export type EmbeddingUsageInput = EmbeddingModelUsage | { tokens: number } | number;

function embeddingTokens(usage: EmbeddingUsageInput): number {
  const tokens = typeof usage === "number" ? usage : usage?.tokens;
  return typeof tokens === "number" && tokens > 0 ? tokens : 0;
}

/**
 * Map an embedding token count onto the `LanguageModelUsage` shape the core
 * calculator consumes. Embedding APIs bill only the input tokens (the text
 * being embedded) — there is no output — so the count maps to `noCacheTokens`
 * and is charged at the model's `inputPer1MTokens` rate.
 */
function embeddingToUsage(tokens: number): LanguageModelUsage {
  return {
    inputTokens: tokens,
    outputTokens: 0,
    totalTokens: tokens,
    inputTokenDetails: {
      noCacheTokens: tokens,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
    },
    outputTokenDetails: { textTokens: 0, reasoningTokens: 0 },
  };
}

export interface EmbeddingCostOptions {
  /** Model id string or an AI SDK `LanguageModel` (its `modelId` is used). */
  model: LanguageModel | string;
  /** `result.usage` from `embed`/`embedMany`, or a raw token count. */
  usage: EmbeddingUsageInput;
  customPricing?: ModelPricing;
  /** Multiply all cost values by this factor (e.g., 1.5 for 150% markup). */
  costMultiplier?: number;
}

/**
 * Compute the cost of an `embed` / `embedMany` call from its token usage.
 *
 * @example
 * ```typescript
 * const { embeddings, usage } = await embedMany({
 *   model: openai.textEmbedding("text-embedding-3-small"),
 *   values: chunks,
 * });
 * const cost = calculateEmbeddingCost({
 *   model: "text-embedding-3-small",
 *   usage,
 * });
 * ```
 */
export function calculateEmbeddingCost(
  options: EmbeddingCostOptions,
): CostBreakdown {
  const { model, usage, customPricing, costMultiplier } = options;

  let cost = calculateCost({
    model,
    usage: embeddingToUsage(embeddingTokens(usage)),
    customPricing,
  });

  if (costMultiplier != null) {
    cost = multiplyCostBreakdown(cost, costMultiplier);
  }

  return cost;
}

/**
 * Convenience one-shot embedding cost calculation. Mirrors {@link getCost} for
 * the language-model path.
 *
 * @example
 * ```typescript
 * const cost = getEmbeddingCost("text-embedding-3-small", usage);
 * ```
 */
export function getEmbeddingCost(
  model: LanguageModel | string,
  usage: EmbeddingUsageInput,
  options?: Omit<EmbeddingCostOptions, "model" | "usage">,
): CostBreakdown {
  return calculateEmbeddingCost({ model, usage, ...options });
}

export interface EmbeddingCostTracker {
  /** Add usage from an `embed`/`embedMany` call (or a raw token count). */
  addUsage(usage: EmbeddingUsageInput): CostBreakdown;
  /** Accumulated cost across all added usage. */
  getTotalCost(): CostBreakdown;
  /** Accumulated embedding tokens across all added usage. */
  getTotalTokens(): number;
  /** Number of usage events added. */
  getEventCount(): number;
  reset(): void;
}

export interface CreateEmbeddingCostTrackerOptions {
  model: LanguageModel | string;
  customPricing?: ModelPricing;
  costMultiplier?: number;
}

/**
 * Accumulate embedding cost across many `embed`/`embedMany` calls for a single
 * model. Mirrors {@link createRealtimeCostTracker} for embedding usage.
 */
export function createEmbeddingCostTracker(
  options: CreateEmbeddingCostTrackerOptions,
): EmbeddingCostTracker {
  const { model, customPricing, costMultiplier } = options;
  // Resolve once so a LanguageModel object and pricing table aren't re-read on every event.
  const modelId = getModelId(model);
  const resolvedPricing = customPricing ?? getModelPricingByModelId(modelId);

  let cost = emptyCostBreakdown();
  let tokens = 0;
  let eventCount = 0;

  return {
    addUsage(usage: EmbeddingUsageInput): CostBreakdown {
      const delta = calculateEmbeddingCost({
        model: modelId,
        usage,
        customPricing: resolvedPricing,
        costMultiplier,
      });
      addCostInPlace(cost, delta);
      tokens += embeddingTokens(usage);
      eventCount++;
      return delta;
    },

    getTotalCost(): CostBreakdown {
      return roundCostBreakdown(cost);
    },

    getTotalTokens(): number {
      return tokens;
    },

    getEventCount(): number {
      return eventCount;
    },

    reset(): void {
      cost = emptyCostBreakdown();
      tokens = 0;
      eventCount = 0;
    },
  };
}
