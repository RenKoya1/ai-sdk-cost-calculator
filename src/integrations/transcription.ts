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

const PER_MILLION = 1_000_000;
const SECONDS_PER_MINUTE = 60;

/**
 * Cost inputs for an AI SDK `transcribe` (speech-to-text) call.
 *
 * `TranscriptionResult` carries no usage but does expose `durationInSeconds`.
 * Two billing modes are supported:
 *   - Per minute (OpenAI `whisper-1`, Groq whisper models): pass
 *     `durationInSeconds` from the result (or `minutes`).
 *   - Per token (OpenAI `gpt-4o-transcribe` / `gpt-4o-mini-transcribe`): pass
 *     `audioTokens` (input) and `textTokens` (output) from `providerMetadata`.
 */
export interface TranscriptionCostOptions {
  /** Select the streaming rate when the provider bills it differently. Default: batch/REST. */
  mode?: "batch" | "streaming";
  /** Model id string or an AI SDK `LanguageModel` (its `modelId` is used). */
  model: LanguageModel | string;
  /** `transcript.durationInSeconds` from the AI SDK `transcribe` result. */
  durationInSeconds?: number;
  /** Explicit audio minutes (overrides `durationInSeconds`). */
  minutes?: number;
  /** Audio input tokens (token-based STT). */
  audioTokens?: number;
  /** Text output tokens (token-based STT). */
  textTokens?: number;
  customPricing?: ModelPricing;
  /** Multiply all cost values by this factor (e.g., 1.5 for 150% markup). */
  costMultiplier?: number;
}

/**
 * Compute the cost of a `transcribe` call.
 *
 * @example
 * ```typescript
 * const transcript = await transcribe({ model: openai.transcription("whisper-1"), audio });
 * const cost = calculateTranscriptionCost({
 *   model: "whisper-1",
 *   durationInSeconds: transcript.durationInSeconds,
 * });
 * ```
 */
export function calculateTranscriptionCost(
  options: TranscriptionCostOptions,
): CostBreakdown {
  const {
    model,
    mode = "batch",
    durationInSeconds,
    minutes,
    audioTokens = 0,
    textTokens = 0,
    customPricing,
    costMultiplier,
  } = options;

  const modelId = getModelId(model);
  const pricing = resolvePricingOrThrow(modelId, customPricing);

  const mins = sanitizeNonNegative(
    minutes ??
      (durationInSeconds != null ? durationInSeconds / SECONDS_PER_MINUTE : 0),
  );
  const safeAudioTokens = sanitizeNonNegative(audioTokens);
  const safeTextTokens = sanitizeNonNegative(textTokens);

  const minuteRate = mode === "streaming"
    ? pricing.transcriptionStreamingPerMinute ?? pricing.transcriptionPerMinute
    : pricing.transcriptionPerMinute;
  const transcriptionCost =
    mins > 0 && minuteRate
      ? mins * sanitizeNonNegative(minuteRate)
      : 0;
  const audioInputCost =
    safeAudioTokens > 0 && pricing.audioInputPer1MTokens
      ? (safeAudioTokens / PER_MILLION) * sanitizeNonNegative(pricing.audioInputPer1MTokens)
      : 0;
  const outputCost =
    safeTextTokens > 0
      ? (safeTextTokens / PER_MILLION) * sanitizeNonNegative(pricing.outputPer1MTokens)
      : 0;

  let cost = emptyCostBreakdown();
  cost.transcriptionCost = roundToMicroDollars(transcriptionCost);
  cost.audioInputCost = roundToMicroDollars(audioInputCost);
  cost.outputCost = roundToMicroDollars(outputCost);
  cost.totalCost = roundToMicroDollars(
    transcriptionCost + audioInputCost + outputCost,
  );

  if (costMultiplier != null) {
    cost = multiplyCostBreakdown(cost, costMultiplier);
  }

  return cost;
}

export interface TranscriptionCostTracker {
  /** Add a `transcribe` call; returns that call's cost. */
  addTranscription(
    options: Omit<TranscriptionCostOptions, "model" | "customPricing" | "costMultiplier">,
  ): CostBreakdown;
  getTotalCost(): CostBreakdown;
  getTotalMinutes(): number;
  getRequestCount(): number;
  reset(): void;
}

export interface CreateTranscriptionCostTrackerOptions {
  model: LanguageModel | string;
  customPricing?: ModelPricing;
  costMultiplier?: number;
}

/** Accumulate cost across many `transcribe` calls for a single model. */
export function createTranscriptionCostTracker(
  options: CreateTranscriptionCostTrackerOptions,
): TranscriptionCostTracker {
  const { model, customPricing, costMultiplier } = options;
  const modelId = getModelId(model);
  const resolvedPricing = customPricing ?? getModelPricingByModelId(modelId);

  let cost = emptyCostBreakdown();
  let minutes = 0;
  let requestCount = 0;

  return {
    addTranscription(opts): CostBreakdown {
      const delta = calculateTranscriptionCost({
        model: modelId,
        ...opts,
        customPricing: resolvedPricing,
        costMultiplier,
      });
      addCostInPlace(cost, delta);
      minutes += sanitizeNonNegative(
        opts.minutes ??
          (opts.durationInSeconds != null
            ? opts.durationInSeconds / SECONDS_PER_MINUTE
            : 0),
      );
      requestCount++;
      return delta;
    },
    getTotalCost: () => roundCostBreakdown(cost),
    getTotalMinutes: () => minutes,
    getRequestCount: () => requestCount,
    reset() {
      cost = emptyCostBreakdown();
      minutes = 0;
      requestCount = 0;
    },
  };
}
