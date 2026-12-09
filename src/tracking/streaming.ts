import type { ModelLike } from "../shared/model";
import type { CompleteTokenUsage } from "../shared/usage";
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
import {
  addUsageToTotals,
  createEmptyUsageTotals,
  totalsToUsage,
} from "../shared/usage";

export interface CostTracker {
  addUsage(usage: CompleteTokenUsage): void;
  getTotalUsage(): CompleteTokenUsage;
  getTotalCost(): CostBreakdown;
  getRequestCount(): number;
  reset(): void;
}

export interface CreateCostTrackerOptions {
  /** Model id string or an AI SDK `LanguageModel` (its `modelId` is used). */
  model: ModelLike;
  customPricing?: ModelPricing;
  /** Multiply all cost values by this factor (e.g., 1.5 for 150% markup) */
  costMultiplier?: number;
}

export function createCostTracker(options: CreateCostTrackerOptions): CostTracker {
  const { model, customPricing, costMultiplier } = options;
  const modelId = getModelId(model);
  const resolvedPricing = customPricing ?? getModelPricingByModelId(modelId);

  let totals = createEmptyUsageTotals();
  let cost = emptyCostBreakdown();
  let requestCount = 0;

  return {
    // Each addUsage represents one completion. Pricing is computed per-call so
    // long-context thresholds and multipliers apply correctly without being
    // distorted by cumulative token totals from prior calls.
    addUsage(usage: CompleteTokenUsage): void {
      let delta = calculateCost({
        model: modelId,
        usage,
        customPricing: resolvedPricing,
      });
      if (costMultiplier != null) {
        delta = multiplyCostBreakdown(delta, costMultiplier);
      }
      addUsageToTotals(totals, usage);
      addCostInPlace(cost, delta);
      requestCount++;
    },

    getTotalUsage(): CompleteTokenUsage {
      return totalsToUsage(totals);
    },

    getTotalCost(): CostBreakdown {
      return roundCostBreakdown(cost);
    },

    getRequestCount(): number {
      return requestCount;
    },

    reset(): void {
      totals = createEmptyUsageTotals();
      cost = emptyCostBreakdown();
      requestCount = 0;
    },
  };
}

export interface StreamCostOptions {
  /** Model id string or an AI SDK `LanguageModel` (its `modelId` is used). */
  model: ModelLike;
  customPricing?: ModelPricing;
  /** Multiply all cost values by this factor (e.g., 1.5 for 150% markup) */
  costMultiplier?: number;
  onCost?: (cost: CostBreakdown, usage: CompleteTokenUsage) => void;
}

export async function calculateStreamCost<
  T extends { usage: CompleteTokenUsage | PromiseLike<CompleteTokenUsage> },
>(
  streamResult: T | Promise<T>,
  options: StreamCostOptions
): Promise<CostBreakdown & { usage: CompleteTokenUsage }> {
  const result = await streamResult;
  // streamText / streamObject expose `usage` as a Promise that resolves when
  // the stream finishes; generateText exposes it as a plain value. `await`
  // handles both — awaiting a non-thenable returns it unchanged. Without this,
  // a streamText result's Promise usage reaches calculateCost unresolved and
  // silently prices to $0.
  const usage = await result.usage;

  let cost = calculateCost({
    model: options.model,
    usage,
    customPricing: options.customPricing,
  });

  if (options.costMultiplier != null) {
    cost = multiplyCostBreakdown(cost, options.costMultiplier);
  }

  if (options.onCost) {
    options.onCost(cost, usage);
  }

  return {
    ...cost,
    usage,
  };
}
