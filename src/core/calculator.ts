import type { LanguageModel, LanguageModelUsage } from "ai";
import { getModelPricingByModelId, type ModelPricing } from "../pricing";
import { getModelId } from "../shared/model";
import {
  COST_COMPONENT_FIELDS,
  type CostBreakdown,
  type CostComponentField,
  type CostModifierOptions,
  type RequestCountOptions,
} from "./types";
import { roundToMicroDollars } from "../shared/cost";
import { getUsageTokenDetails } from "../shared/usage";

const TOKENS_PER_MILLION = 1_000_000;

export type { CostBreakdown } from "./types";

export interface CalculateCostOptions
  extends RequestCountOptions,
    CostModifierOptions {
  /** Model id string or an AI SDK `LanguageModel` (its `modelId` is used). */
  model: LanguageModel | string;
  usage: LanguageModelUsage;
  customPricing?: ModelPricing;
}

interface EffectivePricing {
  inputPer1MTokens: number;
  outputPer1MTokens: number;
  cacheReadPer1MTokens: number;
  cacheWritePer1MTokens: number;
  reasoningPer1MTokens: number;
  isLongContext: boolean;
}

function getEffectivePricing(
  pricing: ModelPricing,
  inputTokens: number,
): EffectivePricing {
  const threshold = pricing.longContextThreshold ?? 200000;
  const isLongContext =
    (pricing.longContextThresholdInclusive
      ? inputTokens >= threshold
      : inputTokens > threshold) &&
    pricing.longContextInputPer1MTokens !== undefined;

  if (isLongContext) {
    return {
      inputPer1MTokens: pricing.longContextInputPer1MTokens!,
      outputPer1MTokens:
        pricing.longContextOutputPer1MTokens ?? pricing.outputPer1MTokens,
      cacheReadPer1MTokens:
        pricing.longContextCacheReadPer1MTokens ??
        pricing.cacheReadPer1MTokens ??
        pricing.longContextInputPer1MTokens!,
      cacheWritePer1MTokens:
        pricing.longContextCacheWritePer1MTokens ??
        pricing.cacheWritePer1MTokens ??
        0,
      reasoningPer1MTokens:
        pricing.longContextReasoningPer1MTokens ??
        pricing.reasoningPer1MTokens ??
        pricing.longContextOutputPer1MTokens ??
        pricing.outputPer1MTokens,
      isLongContext: true,
    };
  }

  return {
    inputPer1MTokens: pricing.inputPer1MTokens,
    outputPer1MTokens: pricing.outputPer1MTokens,
    cacheReadPer1MTokens:
      pricing.cacheReadPer1MTokens ?? pricing.inputPer1MTokens,
    cacheWritePer1MTokens: pricing.cacheWritePer1MTokens ?? 0,
    reasoningPer1MTokens:
      pricing.reasoningPer1MTokens ?? pricing.outputPer1MTokens,
    isLongContext: false,
  };
}

function costFromTokens(tokens: number, per1MTokens: number): number {
  return (tokens / TOKENS_PER_MILLION) * per1MTokens;
}

export function calculateCost(options: CalculateCostOptions): CostBreakdown {
  const {
    model,
    usage,
    customPricing,
    webSearchRequests = 0,
    googleMapsRequests = 0,
    xSearchRequests = 0,
    xSearchPosts,
    xSearchUserProfiles,
    codeExecutionRequests = 0,
    documentSearchRequests = 0,
    collectionsSearchRequests = 0,
    imageGenerations = 0,
    imageInputs = 0,
    sessionDurationSeconds,
    inputTextMessages = 0,
    imageSize,
    audioInputTokens = 0,
    audioOutputTokens = 0,
    imageInputTokens = 0,
    imageCacheReadTokens = 0,
    imageOutputTokens: reportedImageOutputTokens,
    videoInputTokens = 0,
    videoOutputTokens = 0,
    audioInputMinutes = 0,
    audioOutputMinutes = 0,
    imageInputMinutes = 0,
    videoInputMinutes = 0,
    cacheStorageTokenHours = 0,
  } = options;

  const modelId = getModelId(model);
  const pricing = customPricing ?? getModelPricingByModelId(modelId);

  if (!pricing) {
    throw new Error(
      `Unknown model: ${modelId}. Use customPricing option or add the model to pricing/providers`,
    );
  }

  const usageDetails = getUsageTokenDetails(usage);

  if (pricing.sessionPerMinute !== undefined && sessionDurationSeconds === undefined) {
    throw new Error(`${modelId} requires sessionDurationSeconds to price the voice session.`);
  }
  const sessionCost = Math.max(0, sessionDurationSeconds ?? 0) / 60 * (pricing.sessionPerMinute ?? 0);
  if (audioInputTokens > 0 && pricing.audioInputPerMinute !== undefined &&
      pricing.audioInputPer1MTokens === undefined && options.audioInputMinutes === undefined) {
    throw new Error(`${modelId} requires audioInputMinutes to price audio input.`);
  }
  if (audioOutputTokens > 0 && pricing.audioOutputPerMinute !== undefined &&
      pricing.audioOutputPer1MTokens === undefined && options.audioOutputMinutes === undefined) {
    throw new Error(`${modelId} requires audioOutputMinutes to price audio output.`);
  }
  if (pricing.textInputPerMessage !== undefined && options.inputTextMessages === undefined &&
      usageDetails.noCacheTokens > Math.max(0, audioInputTokens)) {
    throw new Error(`${modelId} requires inputTextMessages to price text input events.`);
  }

  // Get effective pricing based on input token count
  const effectivePricing = getEffectivePricing(
    pricing,
    usageDetails.totalInputTokens,
  );

  // Modality billing (realtime / Live). Each input modality (audio/image/video)
  // is a subset of noCacheTokens; audio output is a subset of textTokens. When
  // the model has a rate for a modality and the caller supplies its token count,
  // those tokens are split out of the text charge and billed at the modality
  // rate — or, when a per-minute rate + minutes are supplied, at minutes × rate.
  // If the model has no rate for a modality, its tokens fall back to the regular
  // input/output rate (no split), matching legacy audio behavior.
  const modalityCharge = (
    callerTokens: number,
    remainingPool: number,
    per1M: number | undefined,
    minutes: number,
    perMinute: number | undefined,
  ): { billableTokens: number; cost: number } => {
    const usePerMinute = minutes > 0 && perMinute != null;
    const billed = usePerMinute || per1M != null;
    if (!billed) return { billableTokens: 0, cost: 0 };
    const billableTokens = Math.min(Math.max(0, callerTokens), Math.max(0, remainingPool));
    const cost = usePerMinute
      ? minutes * perMinute!
      : costFromTokens(billableTokens, per1M ?? 0);
    return { billableTokens, cost };
  };

  // Drain input modalities from the noCache pool sequentially so overlapping
  // caller counts can never bill more tokens than actually exist.
  let inputPool = usageDetails.noCacheTokens;
  const audioIn = modalityCharge(
    audioInputTokens, inputPool,
    pricing.audioInputPer1MTokens, audioInputMinutes, pricing.audioInputPerMinute,
  );
  inputPool -= audioIn.billableTokens;
  const imageIn = modalityCharge(
    imageInputTokens, inputPool,
    pricing.imageInputPer1MTokens, imageInputMinutes, pricing.imageInputPerMinute,
  );
  inputPool -= imageIn.billableTokens;
  const videoIn = modalityCharge(
    videoInputTokens, inputPool,
    pricing.videoInputPer1MTokens, videoInputMinutes, pricing.videoInputPerMinute,
  );
  inputPool -= videoIn.billableTokens;

  const audioOut = modalityCharge(
    audioOutputTokens, usageDetails.textTokens,
    pricing.audioOutputPer1MTokens, audioOutputMinutes, pricing.audioOutputPerMinute,
  );

  // Remaining pool after modality splits is the text input charge.
  const inputCost = costFromTokens(inputPool, effectivePricing.inputPer1MTokens) +
    Math.max(0, inputTextMessages) * (pricing.textInputPerMessage ?? 0);

  const audioInputCost = audioIn.cost;
  const imageInputCost = imageIn.cost + Math.max(0, imageInputs) * (pricing.imageInputPerImage ?? 0);
  const videoInputCost = videoIn.cost;

  const cachedImageIn = modalityCharge(
    imageCacheReadTokens, usageDetails.cacheReadTokens,
    pricing.imageCacheReadPer1MTokens, 0, undefined,
  );
  const cacheReadCost = cachedImageIn.cost + costFromTokens(
    usageDetails.cacheReadTokens - cachedImageIn.billableTokens,
    effectivePricing.cacheReadPer1MTokens,
  );

  const cacheWriteCost = costFromTokens(
    usageDetails.cacheWriteTokens,
    effectivePricing.cacheWritePer1MTokens,
  );

  const cacheStorageCost = cacheStorageTokenHours > 0 && pricing.cacheStoragePer1MTokensPerHour
    ? (cacheStorageTokenHours / TOKENS_PER_MILLION) * pricing.cacheStoragePer1MTokensPerHour
    : 0;

  const reasoningCost = costFromTokens(
    usageDetails.reasoningTokens,
    effectivePricing.reasoningPer1MTokens,
  );

  // Calculate image generation cost and determine image token adjustment
  let imageGenerationCost = 0;
  let imageOutputTokens = 0; // Tokens to subtract from the regular output charge

  // Actual token usage takes precedence over size/quality estimates. Dedicated
  // image-only models report all non-reasoning output as image tokens.
  const actualImageTokens = reportedImageOutputTokens ??
    (pricing.imageOutputOnly ? usageDetails.textTokens : undefined);
  if (actualImageTokens !== undefined && pricing.imageOutputPer1MTokens !== undefined) {
    if (pricing.imageOutputOnly && imageGenerations > 0 &&
        usageDetails.textTokens === 0 && reportedImageOutputTokens === undefined) {
      throw new Error(
        `${modelId} requires output token usage to price image generation; image count and size alone are insufficient.`,
      );
    }
    const imageOut = modalityCharge(
      actualImageTokens, usageDetails.textTokens - audioOut.billableTokens,
      pricing.imageOutputPer1MTokens, 0, undefined,
    );
    imageOutputTokens = imageOut.billableTokens;
    imageGenerationCost = imageOut.cost;
  } else if (imageGenerations > 0) {
    if (pricing.imageOutputTokensBySize) {
      // Native image generation (e.g., Gemini image models via generateText)
      // Image tokens are included in completionTokens — subtract them from text output
      const sizeKey = imageSize ?? pricing.imageOutputDefaultSize ?? "1K";
      const tokensPerImage = pricing.imageOutputTokensBySize[sizeKey]
        ?? pricing.imageOutputTokensBySize[pricing.imageOutputDefaultSize ?? "1K"]
        ?? 1120; // fallback: ~1K image

      imageOutputTokens = imageGenerations * tokensPerImage;

      // Use exact per-image price from imageGenerationPricing if available,
      // otherwise compute from token rate (imageOutputPer1MTokens)
      if (pricing.imageGenerationPricing?.[sizeKey]) {
        imageGenerationCost = imageGenerations * pricing.imageGenerationPricing[sizeKey];
      } else if (pricing.imageGenerationPerImage) {
        imageGenerationCost = imageGenerations * pricing.imageGenerationPerImage;
      } else if (pricing.imageOutputPer1MTokens) {
        imageGenerationCost = costFromTokens(imageOutputTokens, pricing.imageOutputPer1MTokens);
      }
    } else {
      // Dedicated image model (e.g., Imagen, DALL-E): flat per-image pricing
      let pricePerImage = imageInputs > 0
        ? pricing.imageEditingPerImage ?? pricing.imageGenerationPerImage ?? 0
        : pricing.imageGenerationPerImage ?? 0;
      if (imageSize && pricing.imageGenerationPricing?.[imageSize]) {
        pricePerImage = pricing.imageGenerationPricing[imageSize];
      }
      imageGenerationCost = imageGenerations * pricePerImage;
    }
  }

  const videoOut = modalityCharge(
    videoOutputTokens, usageDetails.textTokens - imageOutputTokens - audioOut.billableTokens,
    pricing.videoOutputPer1MTokens, 0, undefined,
  );

  // Text output cost. Subtract image, video and audio tokens to avoid double-counting:
  // image tokens are priced at imageOutputPer1MTokens, audio at audioOutputPer1MTokens.
  const textOutputTokens = Math.max(
    0,
    usageDetails.textTokens - imageOutputTokens - audioOut.billableTokens - videoOut.billableTokens,
  );
  const outputCost = costFromTokens(
    textOutputTokens,
    effectivePricing.outputPer1MTokens,
  );

  const audioOutputCost = audioOut.cost;

  // Per-1k request fees: count × (per1kPrice / 1000). Web search has an
  // additional fixed-token charge handled below.
  const feeFor = (count: number, per1k: number | undefined): number =>
    count > 0 && per1k ? (count / 1000) * per1k : 0;

  let webSearchCost = feeFor(webSearchRequests, pricing.webSearchPer1kRequests);
  if (webSearchRequests > 0 && pricing.webSearchTokensPerRequest) {
    // Some models charge fixed tokens per search (e.g., OpenAI mini = 8k tokens)
    webSearchCost += costFromTokens(
      webSearchRequests * pricing.webSearchTokensPerRequest,
      effectivePricing.inputPer1MTokens,
    );
  }

  const googleMapsCost = feeFor(googleMapsRequests, pricing.googleMapsPer1kRequests);
  const hasXSearchCounts = xSearchPosts !== undefined || xSearchUserProfiles !== undefined;
  if (
    xSearchRequests > 0 && !hasXSearchCounts &&
    pricing.xSearchPer1kRequests === undefined &&
    (pricing.xSearchPer1kPosts !== undefined || pricing.xSearchPer1kUserProfiles !== undefined)
  ) {
    throw new Error(`${modelId} requires xSearchPosts / xSearchUserProfiles fetched counts to price X Search.`);
  }
  const xSearchCost = hasXSearchCounts
    ? feeFor(xSearchPosts ?? 0, pricing.xSearchPer1kPosts) +
      feeFor(xSearchUserProfiles ?? 0, pricing.xSearchPer1kUserProfiles)
    : feeFor(xSearchRequests, pricing.xSearchPer1kRequests);
  const codeExecutionCost = feeFor(codeExecutionRequests, pricing.codeExecutionPer1kRequests);
  const documentSearchCost = feeFor(documentSearchRequests, pricing.documentSearchPer1kRequests);
  const collectionsSearchCost = feeFor(collectionsSearchRequests, pricing.collectionsSearchPer1kRequests);

  const components: Record<CostComponentField, number> = {
    inputCost,
    outputCost,
    cacheReadCost,
    cacheWriteCost,
    cacheStorageCost,
    reasoningCost,
    audioInputCost,
    audioOutputCost,
    imageInputCost,
    videoInputCost,
    webSearchCost,
    googleMapsCost,
    xSearchCost,
    codeExecutionCost,
    documentSearchCost,
    collectionsSearchCost,
    imageGenerationCost,
    videoGenerationCost: videoOut.cost,
    // Speech/transcription helpers take different usage shapes.
    speechCost: 0,
    transcriptionCost: 0,
    sessionCost,
    additionalCost: 0,
  };

  // Defensive: clamp every cost component to ≥0. Negative costs are never
  // valid — they only arise from upstream data anomalies (e.g., AI SDK
  // providers occasionally emit negative noCacheTokens when cache size
  // exceeds prompt size). Clamping here guarantees the breakdown contract.
  let totalCost = 0;
  const breakdown = {
    currency: "USD" as const,
    isLongContext: effectivePricing.isLongContext,
    totalCost: 0,
  } as CostBreakdown;
  for (const field of COST_COMPONENT_FIELDS) {
    const value = components[field] > 0 ? components[field] : 0;
    breakdown[field] = roundToMicroDollars(value);
    totalCost += value;
  }
  breakdown.totalCost = roundToMicroDollars(totalCost);
  return breakdown;
}

export function formatCost(cost: number, decimals: number = 6): string {
  return `$${cost.toFixed(decimals)}`;
}

const FORMAT_LABELS: Record<CostComponentField, string> = {
  inputCost: "Input:        ",
  cacheReadCost: "Cache Read:   ",
  cacheWriteCost: "Cache Write:  ",
  cacheStorageCost: "Cache Store:  ",
  outputCost: "Output:       ",
  reasoningCost: "Reasoning:    ",
  audioInputCost: "Audio In:     ",
  audioOutputCost: "Audio Out:    ",
  imageInputCost: "Image In:     ",
  videoInputCost: "Video In:     ",
  webSearchCost: "Web Search:   ",
  googleMapsCost: "Google Maps:  ",
  xSearchCost: "X Search:     ",
  codeExecutionCost: "Code Exec:    ",
  documentSearchCost: "Doc Search:   ",
  collectionsSearchCost: "Collections:  ",
  imageGenerationCost: "Image Gen:    ",
  videoGenerationCost: "Video Gen:    ",
  speechCost: "Speech (TTS): ",
  transcriptionCost: "Transcribe:   ",
  sessionCost: "Session:      ",
  additionalCost: "Additional:   ",
};

const FORMAT_ORDER: CostComponentField[] = [
  "inputCost",
  "audioInputCost",
  "imageInputCost",
  "videoInputCost",
  "cacheReadCost",
  "cacheWriteCost",
  "cacheStorageCost",
  "outputCost",
  "audioOutputCost",
  "reasoningCost",
  "webSearchCost",
  "googleMapsCost",
  "xSearchCost",
  "codeExecutionCost",
  "documentSearchCost",
  "collectionsSearchCost",
  "imageGenerationCost",
  "videoGenerationCost",
  "speechCost",
  "transcriptionCost",
  "sessionCost",
  "additionalCost",
];

export function formatCostBreakdown(
  result: CostBreakdown,
  decimals: number = 6,
): string {
  const lines: string[] = [];
  if (result.isLongContext) {
    lines.push(`(Long context pricing applied)`);
  }
  for (const field of FORMAT_ORDER) {
    const value = result[field];
    if (value > 0) {
      lines.push(`${FORMAT_LABELS[field]} ${formatCost(value, decimals)}`);
    }
  }
  lines.push(`Total:        ${formatCost(result.totalCost, decimals)}`);
  return lines.join("\n");
}
