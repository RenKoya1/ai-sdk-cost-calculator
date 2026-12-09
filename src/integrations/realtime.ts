import type { ModelLike } from "../shared/model";
import type { CompleteTokenUsage } from "../shared/usage";
import { calculateCost } from "../core/calculator";
import type {
  CostBreakdown,
  RequestCountOptions,
} from "../core/types";
import { getModelPricingByModelId, type ModelPricing } from "../pricing";
import {
  addCostInPlace,
  emptyCostBreakdown,
  multiplyCostBreakdown,
  roundCostBreakdown,
  sanitizeNonNegative,
} from "../shared/cost";
import { getModelId } from "../shared/model";

/**
 * Per-modality usage from a realtime / Live session (AI SDK
 * `experimental_useRealtime`, OpenAI Realtime, Gemini Live, xAI Grok Voice).
 *
 * Realtime providers report token counts split by modality rather than as a
 * single input/output pair. Every field is optional — supply only what the
 * provider reports. Amounts are treated as raw counts (not cumulative), so pass
 * a single session total to {@link calculateRealtimeCost} or per-event deltas to
 * {@link createRealtimeCostTracker}.
 */
export interface RealtimeUsage {
  /** Full session duration in seconds (GPT-Live); supply once or as event deltas. */
  sessionDurationSeconds?: number;
  /** Billable text messages for xAI voice, excluding audio/tool-result events. */
  inputTextMessages?: number;
  /** Non-cached text input tokens. */
  inputTextTokens?: number;
  /** Audio input tokens (billed at the model's audio input rate). */
  inputAudioTokens?: number;
  /** Image input tokens (billed at the model's image input rate, if any). */
  inputImageTokens?: number;
  /** Video input tokens (billed at the model's video input rate, if any). */
  inputVideoTokens?: number;
  /** Cached input tokens (billed at the cache-read rate). */
  inputCachedTokens?: number;
  /** Text output tokens. */
  outputTextTokens?: number;
  /** Audio output tokens (billed at the model's audio output rate). */
  outputAudioTokens?: number;

  /**
   * Per-minute billing overrides (Live API alternative to per-token). When set
   * AND the model has the matching per-minute rate, that modality is billed at
   * minutes × rate. Still supply the modality token counts above so they are
   * excluded from the text charge.
   */
  inputAudioMinutes?: number;
  outputAudioMinutes?: number;
  inputImageMinutes?: number;
  inputVideoMinutes?: number;
}

/** Map a {@link RealtimeUsage} to the `LanguageModelUsage` shape the core
 * calculator consumes: modality tokens collapse into the input/output totals,
 * and modality detail is preserved via `inputTokenDetails`/`outputTokenDetails`
 * so the calculator can split them back out at their per-modality rates. */
function realtimeToUsage(usage: RealtimeUsage): CompleteTokenUsage {
  const inputText = sanitizeNonNegative(usage.inputTextTokens);
  const inputAudio = sanitizeNonNegative(usage.inputAudioTokens);
  const inputImage = sanitizeNonNegative(usage.inputImageTokens);
  const inputVideo = sanitizeNonNegative(usage.inputVideoTokens);
  const cacheRead = sanitizeNonNegative(usage.inputCachedTokens);
  const outputText = sanitizeNonNegative(usage.outputTextTokens);
  const outputAudio = sanitizeNonNegative(usage.outputAudioTokens);

  const noCacheTokens = inputText + inputAudio + inputImage + inputVideo;
  const inputTokens = noCacheTokens + cacheRead;
  // Audio output tokens are a subset of the output total (the calculator splits
  // them back out via audioOutputTokens), so textTokens holds the full output.
  const textTokens = outputText + outputAudio;
  const outputTokens = textTokens;

  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    inputTokenDetails: {
      noCacheTokens,
      cacheReadTokens: cacheRead,
      cacheWriteTokens: 0,
    },
    outputTokenDetails: {
      textTokens,
      reasoningTokens: 0,
    },
  };
}

export interface RealtimeCostOptions extends RequestCountOptions {
  /** Model id string or an AI SDK `LanguageModel` (its `modelId` is used). */
  model: ModelLike;
  usage: RealtimeUsage;
  customPricing?: ModelPricing;
  /** Multiply all cost values by this factor (e.g., 1.5 for 150% markup). */
  costMultiplier?: number;
}

/**
 * Compute the cost of a realtime / Live session from its per-modality usage.
 * A thin wrapper over {@link calculateCost} that translates {@link RealtimeUsage}
 * into token + minute billing inputs.
 */
export function calculateRealtimeCost(
  options: RealtimeCostOptions,
): CostBreakdown {
  const { model, usage, customPricing, costMultiplier, ...requestCounts } =
    options;

  let cost = calculateCost({
    model,
    usage: realtimeToUsage(usage),
    customPricing,
    ...requestCounts,
    sessionDurationSeconds: usage.sessionDurationSeconds,
    inputTextMessages: usage.inputTextMessages,
    audioInputTokens: usage.inputAudioTokens ?? 0,
    imageInputTokens: usage.inputImageTokens ?? 0,
    videoInputTokens: usage.inputVideoTokens ?? 0,
    audioOutputTokens: usage.outputAudioTokens ?? 0,
    audioInputMinutes: usage.inputAudioMinutes,
    audioOutputMinutes: usage.outputAudioMinutes,
    imageInputMinutes: usage.inputImageMinutes ?? 0,
    videoInputMinutes: usage.inputVideoMinutes ?? 0,
  });

  if (costMultiplier != null) {
    cost = multiplyCostBreakdown(cost, costMultiplier);
  }

  return cost;
}

export interface RealtimeCostTracker {
  /** Add a usage delta (e.g., from a realtime session usage event). */
  addUsage(usage: RealtimeUsage): CostBreakdown;
  /** Accumulated cost across all added usage. */
  getTotalCost(): CostBreakdown;
  /** Accumulated per-modality usage across the session. */
  getTotalUsage(): Required<RealtimeUsage>;
  /** Number of usage events added. */
  getEventCount(): number;
  reset(): void;
}

export interface CreateRealtimeCostTrackerOptions {
  model: ModelLike;
  customPricing?: ModelPricing;
  costMultiplier?: number;
}

function emptyRealtimeTotals(): Required<RealtimeUsage> {
  return {
    sessionDurationSeconds: 0,
    inputTextMessages: 0,
    inputTextTokens: 0,
    inputAudioTokens: 0,
    inputImageTokens: 0,
    inputVideoTokens: 0,
    inputCachedTokens: 0,
    outputTextTokens: 0,
    outputAudioTokens: 0,
    inputAudioMinutes: 0,
    outputAudioMinutes: 0,
    inputImageMinutes: 0,
    inputVideoMinutes: 0,
  };
}

/**
 * Accumulate cost across a realtime session. Feed each usage event (a delta) to
 * `addUsage`; cost is computed per event so per-minute and modality rates apply
 * correctly, then summed. Mirrors {@link createCostTracker} for realtime usage.
 */
export function createRealtimeCostTracker(
  options: CreateRealtimeCostTrackerOptions,
): RealtimeCostTracker {
  const { model, customPricing, costMultiplier } = options;
  const modelId = getModelId(model);
  const resolvedPricing = customPricing ?? getModelPricingByModelId(modelId);

  let cost = emptyCostBreakdown();
  let totals = emptyRealtimeTotals();
  let eventCount = 0;

  return {
    addUsage(usage: RealtimeUsage): CostBreakdown {
      const delta = calculateRealtimeCost({
        model: modelId,
        usage,
        customPricing: resolvedPricing,
        costMultiplier,
      });
      addCostInPlace(cost, delta);

      totals.sessionDurationSeconds += sanitizeNonNegative(usage.sessionDurationSeconds);
      totals.inputTextMessages += sanitizeNonNegative(usage.inputTextMessages);
      totals.inputTextTokens += sanitizeNonNegative(usage.inputTextTokens);
      totals.inputAudioTokens += sanitizeNonNegative(usage.inputAudioTokens);
      totals.inputImageTokens += sanitizeNonNegative(usage.inputImageTokens);
      totals.inputVideoTokens += sanitizeNonNegative(usage.inputVideoTokens);
      totals.inputCachedTokens += sanitizeNonNegative(usage.inputCachedTokens);
      totals.outputTextTokens += sanitizeNonNegative(usage.outputTextTokens);
      totals.outputAudioTokens += sanitizeNonNegative(usage.outputAudioTokens);
      totals.inputAudioMinutes += sanitizeNonNegative(usage.inputAudioMinutes);
      totals.outputAudioMinutes += sanitizeNonNegative(usage.outputAudioMinutes);
      totals.inputImageMinutes += sanitizeNonNegative(usage.inputImageMinutes);
      totals.inputVideoMinutes += sanitizeNonNegative(usage.inputVideoMinutes);
      eventCount++;

      return delta;
    },

    getTotalCost(): CostBreakdown {
      return roundCostBreakdown(cost);
    },

    getTotalUsage(): Required<RealtimeUsage> {
      return { ...totals };
    },

    getEventCount(): number {
      return eventCount;
    },

    reset(): void {
      cost = emptyCostBreakdown();
      totals = emptyRealtimeTotals();
      eventCount = 0;
    },
  };
}
