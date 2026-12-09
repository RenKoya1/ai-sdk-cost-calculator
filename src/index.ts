// Calculator
export {
  calculateCost,
  formatCost,
  formatCostBreakdown,
  type CostBreakdown,
  type CalculateCostOptions,
} from "./core/calculator";
export type { TokenUsage, CompleteTokenUsage } from "./shared/usage";
export type { ModelLike } from "./shared/model";

// Streaming utilities (single model)
export {
  createCostTracker,
  calculateStreamCost,
  type CostTracker,
  type CreateCostTrackerOptions,
  type StreamCostOptions,
} from "./tracking/streaming";

// Multi-model tracker
export {
  createTracker,
  createMultiModelTracker,
  type MultiModelCostTracker,
  type CreateMultiModelTrackerOptions,
  type ModelCostSummary,
  type AddUsageOptions,
} from "./tracking/tracker";

// AI SDK integration
export {
  withCost,
  onFinishWithCost,
  getCost,
  getModelId,
  createCostAwareAI,
  type CostAwareAI,
  type CreateCostAwareAIOptions,
  type CostAwareOptions,
  type ResultWithCost,
  type FinishResultWithCost,
} from "./integrations/ai-sdk";

// Realtime / Live session integration
export {
  calculateRealtimeCost,
  createRealtimeCostTracker,
  type RealtimeUsage,
  type RealtimeCostOptions,
  type RealtimeCostTracker,
  type CreateRealtimeCostTrackerOptions,
} from "./integrations/realtime";

// Embedding integration (embed / embedMany)
export {
  calculateEmbeddingCost,
  getEmbeddingCost,
  createEmbeddingCostTracker,
  type EmbeddingUsageInput,
  type EmbeddingCostOptions,
  type EmbeddingCostTracker,
  type CreateEmbeddingCostTrackerOptions,
} from "./integrations/embedding";

// Speech (generateSpeech / TTS) integration
export {
  calculateSpeechCost,
  createSpeechCostTracker,
  type SpeechCostOptions,
  type SpeechCostTracker,
  type CreateSpeechCostTrackerOptions,
} from "./integrations/speech";

// Transcription (transcribe / STT) integration
export {
  calculateTranscriptionCost,
  createTranscriptionCostTracker,
  type TranscriptionCostOptions,
  type TranscriptionCostTracker,
  type CreateTranscriptionCostTrackerOptions,
} from "./integrations/transcription";

// Video (experimental_generateVideo) integration
export {
  calculateVideoCost,
  createVideoCostTracker,
  type VideoCostOptions,
  type VideoCostTracker,
  type CreateVideoCostTrackerOptions,
} from "./integrations/video";

// Auto-detection utilities
export {
  detectRequestsFromResult,
  withDetectedRequests,
  DEFAULT_WEB_SEARCH_TOOLS,
  DEFAULT_GOOGLE_MAPS_TOOLS,
  DEFAULT_IMAGE_GENERATION_TOOLS,
  DEFAULT_X_SEARCH_TOOLS,
  DEFAULT_CODE_EXECUTION_TOOLS,
  DEFAULT_DOCUMENT_SEARCH_TOOLS,
  DEFAULT_COLLECTIONS_SEARCH_TOOLS,
  type DetectedRequests,
  type DetectOptions,
  type ResultWithToolCalls,
  type DetectableToolCall,
  type DetectableStep,
} from "./shared/detect-requests";

// Pricing data
export {
  getModelPricing,
  getModelPricingByModelId,
  getAllSupportedModels,
  pricingAt,
  applyPricingSchedule,
  openaiPricing,
  anthropicPricing,
  googlePricing,
  xaiPricing,
  deepseekPricing,
  perplexityPricing,
  mistralPricing,
  groqPricing,
  cerebrasPricing,
  coherePricing,
  togetherPricing,
  fireworksPricing,
  openrouterPricing,
  glmPricing,
  qwenPricing,
  moonshotPricing,
  metaPricing,
  allPricing,
  flatPricing,
  type ModelPricing,
  type ProviderPricing,
  type ImageGenerationPricing,
  type Provider,
  type PricingSchedule,
  type PricingScheduleWindow,
  type PricingAtOptions,
} from "./pricing";
