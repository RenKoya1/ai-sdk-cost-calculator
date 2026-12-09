import type { LanguageModel } from "ai";
import {
  getModelPricingByModelId,
  resolvePricingOrThrow,
  type ModelPricing,
} from "../pricing";
import type { CostBreakdown } from "../core/types";
import {
  addCostInPlace,
  emptyCostBreakdown,
  multiplyCostBreakdown,
  roundCostBreakdown,
  roundToMicroDollars,
  sanitizeNonNegative,
} from "../shared/cost";
import { getModelId } from "../shared/model";

/**
 * Cost inputs for an AI SDK `experimental_generateVideo` call.
 *
 * `GenerateVideoResult` carries no usage — the generated duration/dimensions
 * live in `providerMetadata` (e.g. `providerMetadata.fal.videos[0].duration`).
 * Cost is derived from the video length and count:
 *   - Per second (Google Veo, most models): supply `seconds` (or `duration`).
 *   - Per video (some models): the flat `videoGenerationPerVideo` rate is used
 *     when the model has no per-second rate.
 */
export interface VideoCostOptions {
  /** Model id string or an AI SDK `LanguageModel` (its `modelId` is used). */
  model: LanguageModel | string;
  /** Length of each generated video in seconds (the `duration` you requested,
   *  or `providerMetadata.<provider>.videos[i].duration`). */
  seconds?: number;
  /** Alias for `seconds` (matches the SDK's `duration` option). */
  duration?: number;
  /** Number of videos generated (the `n` option). Defaults to 1. */
  videos?: number;
  customPricing?: ModelPricing;
  /** Multiply all cost values by this factor (e.g., 1.5 for 150% markup). */
  costMultiplier?: number;
}

/**
 * Compute the cost of an `experimental_generateVideo` call.
 *
 * @example
 * ```typescript
 * const { videos } = await generateVideo({ model: vertex.video("veo-3.0-generate-001"), prompt, duration: 8 });
 * const cost = calculateVideoCost({ model: "veo-3.0-generate-001", seconds: 8, videos: videos.length });
 * ```
 */
export function calculateVideoCost(options: VideoCostOptions): CostBreakdown {
  const {
    model,
    seconds,
    duration,
    videos = 1,
    customPricing,
    costMultiplier,
  } = options;

  const modelId = getModelId(model);
  const pricing = resolvePricingOrThrow(modelId, customPricing);

  const count = sanitizeNonNegative(videos);
  const secs = sanitizeNonNegative(seconds ?? duration);

  let videoGenerationCost = 0;
  if (count > 0) {
    if (pricing.videoGenerationPerSecond && secs > 0) {
      videoGenerationCost = count * secs * sanitizeNonNegative(pricing.videoGenerationPerSecond);
    } else if (pricing.videoGenerationPerVideo) {
      videoGenerationCost = count * sanitizeNonNegative(pricing.videoGenerationPerVideo);
    }
  }

  let cost = emptyCostBreakdown();
  cost.videoGenerationCost = roundToMicroDollars(videoGenerationCost);
  cost.totalCost = roundToMicroDollars(videoGenerationCost);

  if (costMultiplier != null) {
    cost = multiplyCostBreakdown(cost, costMultiplier);
  }

  return cost;
}

export interface VideoCostTracker {
  /** Add an `experimental_generateVideo` call; returns that call's cost. */
  addVideo(options: Omit<VideoCostOptions, "model" | "customPricing" | "costMultiplier">): CostBreakdown;
  getTotalCost(): CostBreakdown;
  getTotalVideos(): number;
  getRequestCount(): number;
  reset(): void;
}

export interface CreateVideoCostTrackerOptions {
  model: LanguageModel | string;
  customPricing?: ModelPricing;
  costMultiplier?: number;
}

/** Accumulate cost across many `experimental_generateVideo` calls. */
export function createVideoCostTracker(
  options: CreateVideoCostTrackerOptions,
): VideoCostTracker {
  const { model, customPricing, costMultiplier } = options;
  const modelId = getModelId(model);
  const resolvedPricing = customPricing ?? getModelPricingByModelId(modelId);

  let cost = emptyCostBreakdown();
  let videos = 0;
  let requestCount = 0;

  return {
    addVideo(opts): CostBreakdown {
      const delta = calculateVideoCost({
        model: modelId,
        ...opts,
        customPricing: resolvedPricing,
        costMultiplier,
      });
      addCostInPlace(cost, delta);
      videos += sanitizeNonNegative(opts.videos ?? 1);
      requestCount++;
      return delta;
    },
    getTotalCost: () => roundCostBreakdown(cost),
    getTotalVideos: () => videos,
    getRequestCount: () => requestCount,
    reset() {
      cost = emptyCostBreakdown();
      videos = 0;
      requestCount = 0;
    },
  };
}
