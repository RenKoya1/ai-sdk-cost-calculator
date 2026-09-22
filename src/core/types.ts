/**
 * Per-component cost field names. Used to drive iteration in
 * roundCostBreakdown / multiplyCostBreakdown / addCostBreakdowns / emptyCostBreakdown
 * so adding a new component only requires updating this list.
 */
export const COST_COMPONENT_FIELDS = [
  "inputCost",
  "outputCost",
  "cacheReadCost",
  "cacheWriteCost",
  "cacheStorageCost",
  "reasoningCost",
  "audioInputCost",
  "audioOutputCost",
  "imageInputCost",
  "videoInputCost",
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
] as const;

export type CostComponentField = (typeof COST_COMPONENT_FIELDS)[number];

export type CostBreakdown = {
  [K in CostComponentField]: number;
} & {
  totalCost: number;
  currency: "USD";
  isLongContext: boolean;
};

/**
 * Manual request-count overrides shared by every cost entry point
 * (`calculateCost`, the AI SDK integration, and the trackers). These mirror
 * {@link DetectedRequests} but are all optional: a caller supplies only the
 * counts it wants to bill explicitly, and auto-detection fills the rest.
 */
export interface RequestCountOptions {
  /** Number of web search requests (for grounding/live search) */
  webSearchRequests?: number;
  /** Number of Google Maps API requests */
  googleMapsRequests?: number;
  /** Number of xAI X (Twitter) Search requests */
  xSearchRequests?: number;
  /** X posts fetched, including parent/quoted posts. Overrides legacy call billing. */
  xSearchPosts?: number;
  /** X user profiles fetched. Supply actual fetched counts, not citation counts. */
  xSearchUserProfiles?: number;
  /** Number of xAI Code Execution requests */
  codeExecutionRequests?: number;
  /** Number of xAI Document Search requests */
  documentSearchRequests?: number;
  /** Number of xAI Collections Search requests */
  collectionsSearchRequests?: number;
  /** Number of images generated */
  imageGenerations?: number;
}

/**
 * Non-count billing modifiers shared by the cost entry points: audio token
 * splits, image size selection, and context-cache storage.
 */
export interface CostModifierOptions {
  /** Full session duration in seconds for session-billed models (GPT-Live). */
  sessionDurationSeconds?: number;
  /** Billable text input events for speech-to-speech; excludes audio and tool results. */
  inputTextMessages?: number;
  /** Number of reference images supplied to per-image editing models. */
  imageInputs?: number;
  /** Actual video output tokens, included in usage.outputTokens (textTokens). */
  videoOutputTokens?: number;
  /** Image size/quality for pricing lookup (e.g., "1024x1024", "hd-1024x1024") */
  imageSize?: string;
  /**
   * Audio input tokens. Subset of usage.inputTokens (noCacheTokens). When
   * provided AND the model has audioInputPer1MTokens, charged at the audio rate
   * and subtracted from the regular input charge to avoid double counting.
   */
  audioInputTokens?: number;
  /**
   * Audio output tokens. Subset of usage.outputTokens (textTokens). When
   * provided AND the model has audioOutputPer1MTokens, charged at the audio rate
   * and subtracted from the regular output charge.
   */
  audioOutputTokens?: number;
  /**
   * Non-cached image input tokens (image edits / realtime / Live). Subset of
   * usage.inputTokens (noCacheTokens). When the model has imageInputPer1MTokens,
   * charged at the image rate and subtracted from the regular input charge.
   */
  imageInputTokens?: number;
  /**
   * Cached image input tokens. Subset of usage.inputTokenDetails.cacheReadTokens;
   * excluded from imageInputTokens. Charged at imageCacheReadPer1MTokens when
   * available, otherwise the regular cache-read rate. Included in cacheReadCost.
   */
  imageCacheReadTokens?: number;
  /**
   * Actual image output tokens, included in usage.outputTokens (textTokens).
   * When an image output rate exists, replaces per-image estimates, including
   * when explicitly set to zero. Counts are capped to the remaining output pool.
   * GPT Image 2.5 treats all non-reasoning output as image tokens by default.
   */
  imageOutputTokens?: number;
  /**
   * Video input tokens (realtime / Live). Subset of usage.inputTokens
   * (noCacheTokens). When provided AND the model has videoInputPer1MTokens,
   * charged at the video rate and subtracted from the regular input charge.
   */
  videoInputTokens?: number;
  /**
   * Per-minute billing (realtime / Live). When supplied and the model has the
   * matching per-minute rate, that modality is billed at minutes × rate instead
   * of tokens × per-1M rate. Still pass the modality token counts so they are
   * excluded from the text charge.
   */
  audioInputMinutes?: number;
  audioOutputMinutes?: number;
  imageInputMinutes?: number;
  videoInputMinutes?: number;
  /**
   * Token-hours of context cache storage. token-hours = cached_tokens × hours.
   * Charged at cacheStoragePer1MTokensPerHour (Gemini context caching).
   */
  cacheStorageTokenHours?: number;
}
