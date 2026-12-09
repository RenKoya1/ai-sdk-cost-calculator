import type { LanguageModelUsage, LanguageModel } from "ai";
import { calculateCost } from "../core/calculator";
import type {
  CostBreakdown,
  CostModifierOptions,
  RequestCountOptions,
} from "../core/types";
import { buildAdditionalCost } from "../integrations/ai-sdk";
import { getModelPricingByModelId, type ModelPricing } from "../pricing";
import {
  addCostInPlace,
  emptyCostBreakdown,
  multiplyCostBreakdown,
  roundCostBreakdown,
} from "../shared/cost";
import {
  withDetectedRequests,
  type DetectOptions,
  type ResultWithToolCalls,
} from "../shared/detect-requests";
import { getModelId } from "../shared/model";
import {
  addUsageToTotals,
  createEmptyUsageTotals,
  totalsToUsage,
  type TokenUsage,
  type UsageTokenTotals,
} from "../shared/usage";

/**
 * Options for adding usage to the tracker
 */
export interface AddUsageOptions
  extends DetectOptions,
    RequestCountOptions,
    CostModifierOptions {
  /** Multiply all cost values by this factor (e.g., 1.5 for 150% markup) */
  costMultiplier?: number;
}

/**
 * Per-model cost summary
 */
export interface ModelCostSummary {
  model: string;
  requestCount: number;
  usage: LanguageModelUsage;
  cost: CostBreakdown;
}

/**
 * Multi-model cost tracker instance
 */
export interface MultiModelCostTracker {
  /**
   * Add usage for a specific model
   */
  add(
    model: LanguageModel | string,
    usage: TokenUsage,
    options?: AddUsageOptions,
  ): CostBreakdown;

  /**
   * Create an onFinish callback for use with generateText/streamText
   */
  onFinish<T extends { usage: LanguageModelUsage }>(
    model: LanguageModel | string,
    callback?: (result: T & { cost: CostBreakdown }) => void | Promise<void>,
    options?: AddUsageOptions,
  ): (result: T) => void | Promise<void>;

  /**
   * Get cost breakdown for a specific model
   */
  getModel(model: string): ModelCostSummary | undefined;

  /**
   * Get all tracked models
   */
  getModels(): string[];

  /**
   * Get cost summaries for all models
   */
  getAllCosts(): ModelCostSummary[];

  /**
   * Get total cost across all models
   */
  getTotal(): CostBreakdown;

  /**
   * Get total request count across all models
   */
  getTotalRequestCount(): number;

  /**
   * Reset tracking for a specific model
   */
  resetModel(model: string): void;

  /**
   * Add a raw USD cost without a model (e.g., external API fees)
   */
  addCost(amount: number, label?: string): CostBreakdown;

  /**
   * Get all additional (model-free) costs
   */
  getAdditionalCosts(): Array<{ label?: string; amount: number }>;

  /**
   * Get total additional cost
   */
  getAdditionalCostTotal(): number;

  /**
   * Reset all tracking
   */
  reset(): void;
}

/**
 * Options for creating a multi-model cost tracker
 */
export interface CreateMultiModelTrackerOptions {
  /** Custom pricing overrides by model */
  customPricing?: Record<string, ModelPricing>;
  /** Callback when cost is added */
  onCost?: (model: string, cost: CostBreakdown) => void;
}

interface ModelTrackingData {
  /** Cumulative token usage (for display). Not used for pricing — pricing is per-call. */
  totals: UsageTokenTotals;
  /** Accumulated, already-multiplied cost from each add() call. */
  cost: CostBreakdown;
  /** Cached resolved pricing for this model ID. */
  pricing: ModelPricing | undefined;
  requestCount: number;
}

function createEmptyTrackingData(pricing: ModelPricing | undefined): ModelTrackingData {
  return {
    totals: createEmptyUsageTotals(),
    cost: emptyCostBreakdown(),
    pricing,
    requestCount: 0,
  };
}

/**
 * Create a multi-model cost tracker that can track costs across different models
 *
 * @example
 * ```typescript
 * const tracker = createTracker();
 *
 * // Track usage from different models
 * tracker.add("gpt-4o", result1.usage, { webSearchRequests: 5 });
 * tracker.add("claude-sonnet-4-5", result2.usage);
 * tracker.add("gpt-4o", result3.usage);
 *
 * // Get costs
 * console.log(tracker.getTotal().totalCost);
 * console.log(tracker.getModel("gpt-4o")?.cost.totalCost);
 * ```
 */
export function createMultiModelTracker(
  options: CreateMultiModelTrackerOptions = {},
): MultiModelCostTracker {
  const { customPricing = {}, onCost } = options;
  const modelData = new Map<string, ModelTrackingData>();
  const additionalCosts: Array<{ label?: string; amount: number }> = [];

  function getOrCreateModelData(model: string): ModelTrackingData {
    let data = modelData.get(model);
    if (!data) {
      const custom = Object.hasOwn(customPricing, model)
        ? customPricing[model]
        : undefined;
      data = createEmptyTrackingData(
        custom ?? getModelPricingByModelId(model),
      );
      modelData.set(model, data);
    }
    return data;
  }

  return {
    add(
      model: LanguageModel | string,
      usage: TokenUsage,
      opts?: AddUsageOptions,
    ): CostBreakdown {
      const modelId = getModelId(model);
      const data = getOrCreateModelData(modelId);

      // Price this call independently. Long-context threshold and per-call
      // multiplier must NOT see cumulative token totals from prior calls.
      let delta = calculateCost({
        ...opts,
        model: modelId,
        usage,
        customPricing: data.pricing,
      });

      if (opts?.costMultiplier != null) {
        delta = multiplyCostBreakdown(delta, opts.costMultiplier);
      }

      // Accumulate
      addUsageToTotals(data.totals, usage);
      addCostInPlace(data.cost, delta);
      data.requestCount++;

      onCost?.(modelId, delta);
      return delta;
    },

    onFinish<T extends { usage: LanguageModelUsage }>(
      model: LanguageModel | string,
      callback?: (result: T & { cost: CostBreakdown }) => void | Promise<void>,
      opts?: AddUsageOptions,
    ): (result: T) => void | Promise<void> {
      const modelId = getModelId(model);

      return async (result: T) => {
        // Merge manual counts with auto-detected ones for all request types.
        // Manual values always win. withDetectedRequests is the single source
        // of this merge, shared with the AI SDK integration helpers.
        const counts = withDetectedRequests(
          result as unknown as ResultWithToolCalls,
          { ...opts, model: modelId },
        );
        const enrichedOpts: AddUsageOptions = { ...opts, ...counts };

        const cost = this.add(modelId, result.usage, enrichedOpts);
        if (callback) {
          await callback({ ...result, cost });
        }
      };
    },

    getModel(model: string): ModelCostSummary | undefined {
      const data = modelData.get(model);
      if (!data) return undefined;

      return {
        model,
        requestCount: data.requestCount,
        usage: totalsToUsage(data.totals),
        cost: roundCostBreakdown(data.cost),
      };
    },

    getModels(): string[] {
      return Array.from(modelData.keys());
    },

    getAllCosts(): ModelCostSummary[] {
      return Array.from(modelData.entries()).map(([model, data]) => ({
        model,
        requestCount: data.requestCount,
        usage: totalsToUsage(data.totals),
        cost: roundCostBreakdown(data.cost),
      }));
    },

    getTotal(): CostBreakdown {
      const total = emptyCostBreakdown();
      for (const data of modelData.values()) {
        addCostInPlace(total, data.cost);
      }
      const additionalTotal = additionalCosts.reduce((sum, c) => sum + c.amount, 0);
      total.additionalCost += additionalTotal;
      total.totalCost += additionalTotal;
      return roundCostBreakdown(total);
    },

    getTotalRequestCount(): number {
      let total = 0;
      for (const data of modelData.values()) {
        total += data.requestCount;
      }
      return total;
    },

    addCost(amount: number, label?: string): CostBreakdown {
      const cost = buildAdditionalCost(amount);
      additionalCosts.push({ label, amount });
      onCost?.(label ?? "_additional", cost);
      return cost;
    },

    getAdditionalCosts(): Array<{ label?: string; amount: number }> {
      return [...additionalCosts];
    },

    getAdditionalCostTotal(): number {
      return buildAdditionalCost(
        additionalCosts.reduce((sum, c) => sum + c.amount, 0),
      ).additionalCost;
    },

    resetModel(model: string): void {
      modelData.delete(model);
    },

    reset(): void {
      modelData.clear();
      additionalCosts.length = 0;
    },
  };
}

/**
 * Alias for createMultiModelTracker for convenience
 */
export const createTracker = createMultiModelTracker;
