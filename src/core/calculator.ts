import type { LanguageModel, LanguageModelUsage } from "ai";
import { resolvePricingOrThrow, type ModelPricing } from "../pricing";
import { getModelId } from "../shared/model";
import {
  type CostBreakdown,
  type CostComponentField,
  type CostModifierOptions,
  type RequestCountOptions,
} from "./types";
import { roundToMicroDollars } from "../shared/cost";
import { getUsageTokenDetails } from "../shared/usage";

const TOKENS_PER_MILLION = 1_000_000;
const ZERO_MODALITY = { billableTokens: 0, cost: 0 } as const;

export type { CostBreakdown } from "./types";

export interface CalculateCostOptions
  extends RequestCountOptions,
    CostModifierOptions {
  /** Model id string or an AI SDK `LanguageModel` (its `modelId` is used). */
  model: LanguageModel | string;
  usage: LanguageModelUsage;
  customPricing?: ModelPricing;
}

function costFromTokens(tokens: number, per1MTokens: number): number {
  return tokens > 0 && per1MTokens !== 0
    ? (tokens / TOKENS_PER_MILLION) * per1MTokens
    : 0;
}

function clampNonNegative(value: number): number {
  return value > 0 ? value : 0;
}

function feeFor(count: number, per1k: number | undefined): number {
  return count > 0 && per1k ? (count / 1000) * per1k : 0;
}

// Modality billing (realtime / Live). Each input modality (audio/image/video)
// is a subset of noCacheTokens; audio output is a subset of textTokens. When
// the model has a rate for a modality and the caller supplies its token count,
// those tokens are split out of the text charge and billed at the modality
// rate — or, when a per-minute rate + minutes are supplied, at minutes × rate.
// If the model has no rate for a modality, its tokens fall back to the regular
// input/output rate (no split), matching legacy audio behavior.
function modalityCharge(
  callerTokens: number,
  remainingPool: number,
  per1M: number | undefined,
  minutes: number,
  perMinute: number | undefined,
): { readonly billableTokens: number; readonly cost: number } {
  const usePerMinute = minutes > 0 && perMinute != null;
  if (!usePerMinute && per1M == null) return ZERO_MODALITY;
  if (!usePerMinute && (callerTokens <= 0 || remainingPool <= 0)) {
    return ZERO_MODALITY;
  }
  const billableTokens = Math.min(Math.max(0, callerTokens), Math.max(0, remainingPool));
  const cost = usePerMinute
    ? minutes * perMinute!
    : costFromTokens(billableTokens, per1M ?? 0);
  return { billableTokens, cost };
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
  const pricing = resolvePricingOrThrow(modelId, customPricing);

  const usageDetails = getUsageTokenDetails(usage);

  if (pricing.sessionPerMinute !== undefined && sessionDurationSeconds === undefined) {
    throw new Error(`${modelId} requires sessionDurationSeconds to price the voice session.`);
  }
  const sessionCostRaw = Math.max(0, sessionDurationSeconds ?? 0) / 60 * (pricing.sessionPerMinute ?? 0);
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

  // Resolve effective per-1M rates based on input token count
  const threshold = pricing.longContextThreshold ?? 200000;
  const isLongContext =
    pricing.longContextInputPer1MTokens !== undefined &&
    (pricing.longContextThresholdInclusive
      ? usageDetails.totalInputTokens >= threshold
      : usageDetails.totalInputTokens > threshold);

  const inputPer1M = isLongContext
    ? pricing.longContextInputPer1MTokens!
    : pricing.inputPer1MTokens;
  const outputPer1M = isLongContext
    ? (pricing.longContextOutputPer1MTokens ?? pricing.outputPer1MTokens)
    : pricing.outputPer1MTokens;
  const cacheReadPer1M = isLongContext
    ? (pricing.longContextCacheReadPer1MTokens ??
      pricing.cacheReadPer1MTokens ??
      pricing.longContextInputPer1MTokens!)
    : (pricing.cacheReadPer1MTokens ?? pricing.inputPer1MTokens);
  const cacheWritePer1M = isLongContext
    ? (pricing.longContextCacheWritePer1MTokens ?? pricing.cacheWritePer1MTokens ?? 0)
    : (pricing.cacheWritePer1MTokens ?? 0);
  const reasoningPer1M = isLongContext
    ? (pricing.longContextReasoningPer1MTokens ??
      pricing.reasoningPer1MTokens ??
      pricing.longContextOutputPer1MTokens ??
      pricing.outputPer1MTokens)
    : (pricing.reasoningPer1MTokens ?? pricing.outputPer1MTokens);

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
  const inputCostRaw = costFromTokens(inputPool, inputPer1M) +
    Math.max(0, inputTextMessages) * (pricing.textInputPerMessage ?? 0);

  const audioInputCostRaw = audioIn.cost;
  const imageInputCostRaw = imageIn.cost + Math.max(0, imageInputs) * (pricing.imageInputPerImage ?? 0);
  const videoInputCostRaw = videoIn.cost;

  const cachedImageIn = modalityCharge(
    imageCacheReadTokens, usageDetails.cacheReadTokens,
    pricing.imageCacheReadPer1MTokens, 0, undefined,
  );
  const cacheReadCostRaw = cachedImageIn.cost + costFromTokens(
    usageDetails.cacheReadTokens - cachedImageIn.billableTokens,
    cacheReadPer1M,
  );

  const cacheWriteCostRaw = costFromTokens(usageDetails.cacheWriteTokens, cacheWritePer1M);

  const cacheStorageCostRaw = cacheStorageTokenHours > 0 && pricing.cacheStoragePer1MTokensPerHour
    ? (cacheStorageTokenHours / TOKENS_PER_MILLION) * pricing.cacheStoragePer1MTokensPerHour
    : 0;

  const reasoningCostRaw = costFromTokens(usageDetails.reasoningTokens, reasoningPer1M);

  // Calculate image generation cost and determine image token adjustment
  let imageGenerationCostRaw = 0;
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
    imageGenerationCostRaw = imageOut.cost;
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
        imageGenerationCostRaw = imageGenerations * pricing.imageGenerationPricing[sizeKey];
      } else if (pricing.imageGenerationPerImage) {
        imageGenerationCostRaw = imageGenerations * pricing.imageGenerationPerImage;
      } else if (pricing.imageOutputPer1MTokens) {
        imageGenerationCostRaw = costFromTokens(imageOutputTokens, pricing.imageOutputPer1MTokens);
      }
    } else {
      // Dedicated image model (e.g., Imagen, DALL-E): flat per-image pricing
      let pricePerImage = imageInputs > 0
        ? pricing.imageEditingPerImage ?? pricing.imageGenerationPerImage ?? 0
        : pricing.imageGenerationPerImage ?? 0;
      if (imageSize && pricing.imageGenerationPricing?.[imageSize]) {
        pricePerImage = pricing.imageGenerationPricing[imageSize];
      }
      imageGenerationCostRaw = imageGenerations * pricePerImage;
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
  const outputCostRaw = costFromTokens(textOutputTokens, outputPer1M);

  const audioOutputCostRaw = audioOut.cost;

  let webSearchCostRaw = feeFor(webSearchRequests, pricing.webSearchPer1kRequests);
  if (webSearchRequests > 0 && pricing.webSearchTokensPerRequest) {
    // Some models charge fixed tokens per search (e.g., OpenAI mini = 8k tokens)
    webSearchCostRaw += costFromTokens(
      webSearchRequests * pricing.webSearchTokensPerRequest,
      inputPer1M,
    );
  }

  const googleMapsCostRaw = feeFor(googleMapsRequests, pricing.googleMapsPer1kRequests);
  const hasXSearchCounts = xSearchPosts !== undefined || xSearchUserProfiles !== undefined;
  if (
    xSearchRequests > 0 && !hasXSearchCounts &&
    pricing.xSearchPer1kRequests === undefined &&
    (pricing.xSearchPer1kPosts !== undefined || pricing.xSearchPer1kUserProfiles !== undefined)
  ) {
    throw new Error(`${modelId} requires xSearchPosts / xSearchUserProfiles fetched counts to price X Search.`);
  }
  const xSearchCostRaw = hasXSearchCounts
    ? feeFor(xSearchPosts ?? 0, pricing.xSearchPer1kPosts) +
      feeFor(xSearchUserProfiles ?? 0, pricing.xSearchPer1kUserProfiles)
    : feeFor(xSearchRequests, pricing.xSearchPer1kRequests);
  const codeExecutionCostRaw = feeFor(codeExecutionRequests, pricing.codeExecutionPer1kRequests);
  const documentSearchCostRaw = feeFor(documentSearchRequests, pricing.documentSearchPer1kRequests);
  const collectionsSearchCostRaw = feeFor(collectionsSearchRequests, pricing.collectionsSearchPer1kRequests);

  // Defensive: clamp every cost component to ≥0 before rounding & summing.
  const inputCost = clampNonNegative(inputCostRaw);
  const outputCost = clampNonNegative(outputCostRaw);
  const cacheReadCost = clampNonNegative(cacheReadCostRaw);
  const cacheWriteCost = clampNonNegative(cacheWriteCostRaw);
  const cacheStorageCost = clampNonNegative(cacheStorageCostRaw);
  const reasoningCost = clampNonNegative(reasoningCostRaw);
  const audioInputCost = clampNonNegative(audioInputCostRaw);
  const audioOutputCost = clampNonNegative(audioOutputCostRaw);
  const imageInputCost = clampNonNegative(imageInputCostRaw);
  const videoInputCost = clampNonNegative(videoInputCostRaw);
  const webSearchCost = clampNonNegative(webSearchCostRaw);
  const googleMapsCost = clampNonNegative(googleMapsCostRaw);
  const xSearchCost = clampNonNegative(xSearchCostRaw);
  const codeExecutionCost = clampNonNegative(codeExecutionCostRaw);
  const documentSearchCost = clampNonNegative(documentSearchCostRaw);
  const collectionsSearchCost = clampNonNegative(collectionsSearchCostRaw);
  const imageGenerationCost = clampNonNegative(imageGenerationCostRaw);
  const videoGenerationCost = clampNonNegative(videoOut.cost);
  const sessionCost = clampNonNegative(sessionCostRaw);

  const totalCost =
    inputCost +
    outputCost +
    cacheReadCost +
    cacheWriteCost +
    cacheStorageCost +
    reasoningCost +
    audioInputCost +
    audioOutputCost +
    imageInputCost +
    videoInputCost +
    webSearchCost +
    googleMapsCost +
    xSearchCost +
    codeExecutionCost +
    documentSearchCost +
    collectionsSearchCost +
    imageGenerationCost +
    videoGenerationCost +
    sessionCost;

  return {
    inputCost: roundToMicroDollars(inputCost),
    outputCost: roundToMicroDollars(outputCost),
    cacheReadCost: roundToMicroDollars(cacheReadCost),
    cacheWriteCost: roundToMicroDollars(cacheWriteCost),
    cacheStorageCost: roundToMicroDollars(cacheStorageCost),
    reasoningCost: roundToMicroDollars(reasoningCost),
    audioInputCost: roundToMicroDollars(audioInputCost),
    audioOutputCost: roundToMicroDollars(audioOutputCost),
    imageInputCost: roundToMicroDollars(imageInputCost),
    videoInputCost: roundToMicroDollars(videoInputCost),
    webSearchCost: roundToMicroDollars(webSearchCost),
    googleMapsCost: roundToMicroDollars(googleMapsCost),
    xSearchCost: roundToMicroDollars(xSearchCost),
    codeExecutionCost: roundToMicroDollars(codeExecutionCost),
    documentSearchCost: roundToMicroDollars(documentSearchCost),
    collectionsSearchCost: roundToMicroDollars(collectionsSearchCost),
    imageGenerationCost: roundToMicroDollars(imageGenerationCost),
    videoGenerationCost: roundToMicroDollars(videoGenerationCost),
    speechCost: 0,
    transcriptionCost: 0,
    sessionCost: roundToMicroDollars(sessionCost),
    additionalCost: 0,
    totalCost: roundToMicroDollars(totalCost),
    currency: "USD",
    isLongContext,
  };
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
