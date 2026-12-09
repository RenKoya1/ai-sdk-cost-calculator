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

/**
 * Cost inputs for an AI SDK `generateSpeech` (text-to-speech) call.
 *
 * `SpeechResult` carries no usage, so cost is derived from the input text.
 * Two billing modes are supported:
 *   - Per character (OpenAI `tts-1` / `tts-1-hd`): supply `text` or `characters`.
 *   - Per token (OpenAI `gpt-4o-mini-tts`, Gemini TTS): supply `textTokens`
 *     (input) and `audioTokens` (output). Token counts come from the provider's
 *     `providerMetadata` since the SDK does not surface a usage object.
 */
export interface SpeechCostOptions {
  /** Model id string or an AI SDK `LanguageModel` (its `modelId` is used). */
  model: LanguageModel | string;
  /** Input text sent to the model; `text.length` is the character count for
   *  per-character models when `characters` is not given. */
  text?: string;
  /** Explicit input character count (overrides `text.length`). */
  characters?: number;
  /** Input text tokens (token-based TTS). */
  textTokens?: number;
  /** Output audio tokens (token-based TTS). */
  audioTokens?: number;
  customPricing?: ModelPricing;
  /** Multiply all cost values by this factor (e.g., 1.5 for 150% markup). */
  costMultiplier?: number;
}

/**
 * Compute the cost of a `generateSpeech` call.
 *
 * @example
 * ```typescript
 * const audio = await generateSpeech({ model: openai.speech("tts-1"), text });
 * const cost = calculateSpeechCost({ model: "tts-1", text });
 * ```
 */
export function calculateSpeechCost(options: SpeechCostOptions): CostBreakdown {
  const {
    model,
    text,
    characters,
    textTokens = 0,
    audioTokens = 0,
    customPricing,
    costMultiplier,
  } = options;

  const modelId = getModelId(model);
  const pricing = resolvePricingOrThrow(modelId, customPricing);

  const chars = sanitizeNonNegative(characters ?? text?.length);
  const safeTextTokens = sanitizeNonNegative(textTokens);
  const safeAudioTokens = sanitizeNonNegative(audioTokens);

  const speechCost =
    chars > 0 && pricing.speechPer1MCharacters
      ? (chars / PER_MILLION) * sanitizeNonNegative(pricing.speechPer1MCharacters)
      : 0;
  const inputCost =
    safeTextTokens > 0
      ? (safeTextTokens / PER_MILLION) * sanitizeNonNegative(pricing.inputPer1MTokens)
      : 0;
  const audioOutputCost =
    safeAudioTokens > 0 && pricing.audioOutputPer1MTokens
      ? (safeAudioTokens / PER_MILLION) * sanitizeNonNegative(pricing.audioOutputPer1MTokens)
      : 0;

  let cost = emptyCostBreakdown();
  cost.speechCost = roundToMicroDollars(speechCost);
  cost.inputCost = roundToMicroDollars(inputCost);
  cost.audioOutputCost = roundToMicroDollars(audioOutputCost);
  cost.totalCost = roundToMicroDollars(speechCost + inputCost + audioOutputCost);

  if (costMultiplier != null) {
    cost = multiplyCostBreakdown(cost, costMultiplier);
  }

  return cost;
}

export interface SpeechCostTracker {
  /** Add a `generateSpeech` call; returns that call's cost. */
  addSpeech(options: Omit<SpeechCostOptions, "model" | "customPricing" | "costMultiplier">): CostBreakdown;
  getTotalCost(): CostBreakdown;
  getTotalCharacters(): number;
  getRequestCount(): number;
  reset(): void;
}

export interface CreateSpeechCostTrackerOptions {
  model: LanguageModel | string;
  customPricing?: ModelPricing;
  costMultiplier?: number;
}

/** Accumulate cost across many `generateSpeech` calls for a single model. */
export function createSpeechCostTracker(
  options: CreateSpeechCostTrackerOptions,
): SpeechCostTracker {
  const { model, customPricing, costMultiplier } = options;
  const modelId = getModelId(model);
  const resolvedPricing = customPricing ?? getModelPricingByModelId(modelId);

  let cost = emptyCostBreakdown();
  let characters = 0;
  let requestCount = 0;

  return {
    addSpeech(opts): CostBreakdown {
      const delta = calculateSpeechCost({
        model: modelId,
        ...opts,
        customPricing: resolvedPricing,
        costMultiplier,
      });
      addCostInPlace(cost, delta);
      characters += sanitizeNonNegative(opts.characters ?? opts.text?.length);
      requestCount++;
      return delta;
    },
    getTotalCost: () => roundCostBreakdown(cost),
    getTotalCharacters: () => characters,
    getRequestCount: () => requestCount,
    reset() {
      cost = emptyCostBreakdown();
      characters = 0;
      requestCount = 0;
    },
  };
}
