export interface ModelPricing {
  // Standard pricing (≤ threshold tokens)
  inputPer1MTokens: number;
  outputPer1MTokens: number;
  cacheReadPer1MTokens?: number;
  cacheWritePer1MTokens?: number;
  reasoningPer1MTokens?: number;

  // Audio pricing — text/image/video tokens are charged at input/output rates
  // above; audio tokens are charged here when separately specified by caller
  // (Gemini 2.5/3 Flash, Live API, TTS).
  audioInputPer1MTokens?: number;
  audioOutputPer1MTokens?: number;

  // Text-to-speech billed per input character (OpenAI tts-1 = $15/1M chars,
  // tts-1-hd = $30/1M). Used by calculateSpeechCost when the model has no
  // per-token audio rate. Token-based TTS (gpt-4o-mini-tts, Gemini TTS) uses
  // inputPer1MTokens + audioOutputPer1MTokens instead.
  speechPer1MCharacters?: number;

  // Transcription billed per minute of audio (OpenAI whisper-1 = $0.006/min,
  // Groq whisper models per hour ÷ 60). Used by calculateTranscriptionCost.
  // Token-based transcription (gpt-4o-transcribe) uses audioInputPer1MTokens +
  // outputPer1MTokens instead.
  transcriptionPerMinute?: number;
  transcriptionStreamingPerMinute?: number;

  // Realtime / Live modality input pricing. On realtime models, image and video
  // input tokens are often billed at a different rate than text input (e.g.
  // Gemini Live: text $0.75, image/video $1.00 per 1M). Charged only when the
  // caller supplies imageInputTokens / videoInputTokens.
  imageInputPer1MTokens?: number;
  // Cached image input tokens are split from the cache-read pool, independently
  // of non-cached imageInputTokens. Included in CostBreakdown.cacheReadCost.
  imageCacheReadPer1MTokens?: number;
  videoInputPer1MTokens?: number;
  videoOutputPer1MTokens?: number;
  imageInputPerImage?: number; // Reference images for per-image generation/editing

  // Per-minute billing (realtime / Live API alternative to per-token). When the
  // caller supplies the matching *Minutes modifier, the modality is billed at
  // minutes × rate instead of tokens × per-1M rate. The modality token counts
  // are still used to exclude those tokens from the text charge.
  audioInputPerMinute?: number;
  audioOutputPerMinute?: number;
  sessionPerMinute?: number; // Full session duration (GPT-Live), not separate audio streams
  textInputPerMessage?: number; // Billable text events (xAI Speech to Speech)
  imageInputPerMinute?: number;
  videoInputPerMinute?: number;

  // Context cache storage (Gemini): charged per hour the cache exists.
  // Caller supplies token-hours via cacheStorageTokenHours.
  cacheStoragePer1MTokensPerHour?: number;

  // Long context pricing (> threshold tokens)
  longContextThreshold?: number; // Default: 200000
  longContextThresholdInclusive?: boolean; // Default false (>); true uses >=
  longContextInputPer1MTokens?: number;
  longContextOutputPer1MTokens?: number;
  longContextCacheReadPer1MTokens?: number;
  longContextCacheWritePer1MTokens?: number;
  longContextReasoningPer1MTokens?: number

  // Web search pricing
  webSearchPer1kRequests?: number; // Cost per 1,000 web search requests
  webSearchTokensPerRequest?: number; // Fixed tokens charged per search (e.g., OpenAI charges 8k tokens)

  // Google Maps pricing
  googleMapsPer1kRequests?: number; // Cost per 1,000 Google Maps API requests

  // xAI tool pricing (per 1,000 calls)
  xSearchPer1kRequests?: number; // X (Twitter) search
  xSearchPer1kPosts?: number; // xAI posts fetched (since 2026-09-21)
  xSearchPer1kUserProfiles?: number; // xAI user profiles fetched
  codeExecutionPer1kRequests?: number; // Python code execution
  documentSearchPer1kRequests?: number; // Document search
  collectionsSearchPer1kRequests?: number; // xAI Collections search

  // Image generation pricing (per image) - for dedicated image models (Imagen, DALL-E)
  imageGenerationPerImage?: number; // Default cost per image
  imageEditingPerImage?: number; // Default output price when reference images are supplied
  imageGenerationPricing?: ImageGenerationPricing; // Detailed pricing by size/quality

  // Video generation pricing (experimental_generateVideo). Most models bill per
  // second of generated video (Google Veo); some bill a flat rate per video.
  // Charged by calculateVideoCost from the caller-supplied duration/count, since
  // GenerateVideoResult carries no usage object.
  videoGenerationPerSecond?: number;
  videoGenerationPerVideo?: number;

  // Native image output pricing - for models where image tokens are in completionTokens
  // (e.g., Gemini image models via generateText)
  // When set, image tokens are subtracted from text output and priced at this rate
  imageOutputPer1MTokens?: number; // e.g., $60/1M for Gemini image output
  // Dedicated models whose non-reasoning output consists entirely of image
  // tokens (e.g., GPT Image 2.5). Bill usage.outputTokens at the image rate
  // without requiring an explicit imageOutputTokens split.
  imageOutputOnly?: boolean;
  imageOutputTokensBySize?: Record<string, number>; // e.g., { "1K": 1120, "2K": 1680 }
  imageOutputDefaultSize?: string; // Default size key when imageSize is not specified (e.g., "1K")

  // Time-of-use pricing (DeepSeek peak / off-peak). The rates above apply
  // inside the schedule's windows; outside them every per-1M-token rate is
  // multiplied by `outside.multiplier`. calculateCost ignores the schedule and
  // always bills the in-window rates; resolve the rate for a request time with
  // pricingAt() / applyPricingSchedule() and pass it as customPricing.
  schedule?: PricingSchedule;
}

/**
 * A recurring weekly window, in UTC. `days` uses Date#getUTCDay numbering
 * (0 = Sunday … 6 = Saturday). `hours` is a half-open [start, end) range of
 * UTC hours with 0 <= start < end <= 24; split windows that cross midnight.
 */
export interface PricingScheduleWindow {
  days: number[];
  hours: [number, number];
}

export interface PricingSchedule {
  /** Windows in which the model's listed rates apply. */
  windowsUtc: PricingScheduleWindow[];
  /** Outside every window, per-1M-token rates are multiplied by this factor. */
  outside: { multiplier: number };
}

/**
 * Image generation pricing by size and quality.
 * Keys can be:
 * - Pixel-count categories for Gemini native image gen: "512px", "1K", "2K", "4K"
 *   (aspect-ratio independent, based on total pixel count)
 * - Fixed resolutions for Imagen/OpenAI: "1024x1024", "1536x1536"
 * - Quality+resolution for OpenAI: "hd-1024x1024"
 */
export interface ImageGenerationPricing {
  [sizeOrQuality: string]: number;
}

export interface ProviderPricing {
  [modelId: string]: ModelPricing;
}
