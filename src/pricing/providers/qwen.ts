import type { ProviderPricing } from "../types";

// Source: https://www.alibabacloud.com/help/en/model-studio/model-pricing
// (International/Singapore endpoint, USD, snapshot 2026-12-09)
// Tiered pricing simplified to base (lowest input-length) tier.
// Cache rates follow the documented model/mode; request-specific modes may
// require customPricing. See https://www.alibabacloud.com/help/en/model-studio/context-cache
export const qwenPricing: ProviderPricing = {
  // Verified 2026-10-01 against Model Studio pricing and context-cache docs.
  // Open weights: flat pricing across the full 1M context window. The 27B
  // cache rates use explicit caching; implicit cache reads cost $0.10/1M.
  // 2.4T cache-hit pricing is console-only: use customPricing for cache reads.
  "qwen3.8-2.4t-a95b": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheWritePer1MTokens: 2.5,
  },
  "qwen3.8-27b": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 3,
    cacheReadPer1MTokens: 0.05,
    cacheWritePer1MTokens: 0.625,
  },
  // Omni Flash has one input rate for text, image, video, and audio.
  // Its fixed cached-input rate differs from the text-only Flash model.
  "qwen3.8-omni-flash": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.47,
    cacheReadPer1MTokens: 0.016,
  },
  // Realtime bills both output audio and its accompanying text.
  "qwen3.8-omni-flash-realtime": {
    inputPer1MTokens: 0.23,
    audioInputPer1MTokens: 0.93,
    imageInputPer1MTokens: 0.23,
    videoInputPer1MTokens: 0.23,
    outputPer1MTokens: 0.7,
    audioOutputPer1MTokens: 1.87,
  },
  "qwen-audio-3.1-realtime-plus": {
    inputPer1MTokens: 0.8,
    audioInputPer1MTokens: 6.4,
    outputPer1MTokens: 6.4,
    audioOutputPer1MTokens: 24,
  },
  // Qwen Audio 3.1 ASR bills actual input audio and output text tokens,
  // instead of the previous generation's duration-based rates.
  "qwen-audio-3.1-asr-flash": {
    inputPer1MTokens: 0.15,
    audioInputPer1MTokens: 0.15,
    outputPer1MTokens: 0.47,
  },
  "qwen-audio-3.1-asr-flash-filetrans": {
    inputPer1MTokens: 0.15,
    audioInputPer1MTokens: 0.15,
    outputPer1MTokens: 0.47,
  },
  "qwen-audio-3.1-asr-flash-message": {
    inputPer1MTokens: 0.93,
    audioInputPer1MTokens: 0.93,
    outputPer1MTokens: 0.7,
  },
  "qwen-audio-3.1-asr-flash-streaming": {
    inputPer1MTokens: 0.93,
    audioInputPer1MTokens: 0.93,
    outputPer1MTokens: 0.7,
  },
  // Input-only decision model, free during its preview, which goes offline
  // on 2026-12-14 in favor of decision-model.
  "decision-model-preview": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
  },
  // Decision Model (GA 2026-11-25): $0.042/1M input, no output charge.
  // https://www.alibabacloud.com/help/en/model-studio/decision-model-stable
  "decision-model": {
    inputPer1MTokens: 0.042,
    outputPer1MTokens: 0,
  },
  // Qwen Audio 3.1 Live (2026-11-23): realtime voice billed on session time,
  // $0.000710/second (idle and mute included); backend model calls are
  // separate. The 3-second minimum is not modeled.
  // https://www.alibabacloud.com/help/en/model-studio/qwen-audio-3-1-live
  "qwen-audio-3.1-live": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    sessionPerMinute: 0.00071 * 60,
  },
  // Qwen4 35B-A3B (2026-12-04, verified 2026-12-09): one tier up to the 1M
  // context, same rate for thinking and non-thinking. Implicit and explicit
  // cache hits $0.003; cache creation is the 5-minute rate (1-hour is $0.12).
  // Global endpoints bill $0.057 / $0.339; use customPricing there.
  // https://www.alibabacloud.com/help/en/model-studio/qwen4-35b-a3b
  "qwen4-35b-a3b": {
    inputPer1MTokens: 0.06,
    outputPer1MTokens: 0.36,
    cacheReadPer1MTokens: 0.003,
    cacheWritePer1MTokens: 0.075,
  },
  // Qwen4 Max — new flagship, verified 2026-11-19. One tier up to the 1M
  // context, same rate for thinking and non-thinking. Explicit and implicit
  // cache hits are 5% of input; cache creation is the 5-minute rate (1-hour
  // is $3). Global endpoints bill $1.413 / $4.24; use customPricing there.
  "qwen4-max": {
    inputPer1MTokens: 1.5,
    outputPer1MTokens: 4.5,
    cacheReadPer1MTokens: 0.075,
    cacheWritePer1MTokens: 1.875,
  },
  // Official September snapshot; verified against Model Studio pricing 2026-09-22.
  "qwen3.8-max-0902": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.2,
    cacheWritePer1MTokens: 2.5,
  },
  // Qwen3.8 Max — current flagship (flat pricing; cache read = 10% of input,
  // cache creation = 125% of input on the Singapore endpoint)
  "qwen3.8-max": {
    inputPer1MTokens: 2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.2,
    cacheWritePer1MTokens: 2.5,
  },
  // Qwen3.8 Flash — 1M context, flat pricing (cache read = 10% of input)
  "qwen3.8-flash": {
    inputPer1MTokens: 0.15,
    outputPer1MTokens: 0.47,
    cacheReadPer1MTokens: 0.015,
  },
  // Qwen3.7 Max — previous flagship (flat pricing; implicit cache read = 20% of input)
  "qwen3.7-max": {
    inputPer1MTokens: 2.5,
    outputPer1MTokens: 7.5,
    cacheReadPer1MTokens: 0.5,
  },
  // Qwen3.7 Plus — multimodal, tiered by input length (>256K = 3x)
  "qwen3.7-plus": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 1.6,
    cacheReadPer1MTokens: 0.08,
    longContextThreshold: 256000,
    longContextInputPer1MTokens: 1.2,
    longContextOutputPer1MTokens: 4.8,
  },
  // Qwen3.6 Plus / Flash — International list, verified 2026-11-10; tiered by
  // input length (>256K). Cache rates not confirmed, so none are set.
  "qwen3.6-plus": {
    inputPer1MTokens: 0.5,
    outputPer1MTokens: 3,
    longContextThreshold: 256000,
    longContextInputPer1MTokens: 2,
    longContextOutputPer1MTokens: 6,
  },
  "qwen3.6-flash": {
    inputPer1MTokens: 0.25,
    outputPer1MTokens: 1.5,
    longContextThreshold: 256000,
    longContextInputPer1MTokens: 1,
    longContextOutputPer1MTokens: 4,
  },
  // Qwen3.6 open-weight models
  "qwen3.6-35b-a3b": {
    inputPer1MTokens: 0.375,
    outputPer1MTokens: 2.25,
  },
  "qwen3.6-27b": {
    inputPer1MTokens: 0.6,
    outputPer1MTokens: 3.6,
  },
  // Qwen3 Max
  "qwen3-max": {
    inputPer1MTokens: 1.2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.12,
  },
  "qwen3-max-preview": {
    inputPer1MTokens: 1.2,
    outputPer1MTokens: 6,
    cacheReadPer1MTokens: 0.12,
  },

  // Qwen3.5 Plus / Flash
  "qwen3.5-plus": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 2.4,
  },
  "qwen3.5-flash": {
    inputPer1MTokens: 0.1,
    outputPer1MTokens: 0.4,
    cacheReadPer1MTokens: 0.01,
  },

  // Qwen Plus / Flash / Turbo / Long
  "qwen-plus": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 1.2,
  },
  "qwen-plus-latest": {
    inputPer1MTokens: 0.4,
    outputPer1MTokens: 1.2,
  },
  "qwen-flash": {
    inputPer1MTokens: 0.05,
    outputPer1MTokens: 0.4,
    cacheReadPer1MTokens: 0.005,
  },
  "qwen-turbo": {
    inputPer1MTokens: 0.05,
    outputPer1MTokens: 0.2,
    cacheReadPer1MTokens: 0.025,
  },
  "qwen-turbo-latest": {
    inputPer1MTokens: 0.05,
    outputPer1MTokens: 0.2,
    cacheReadPer1MTokens: 0.025,
  },
  "qwen-long": {
    inputPer1MTokens: 0.072,
    outputPer1MTokens: 0.287,
  },
  "qwen-long-latest": {
    inputPer1MTokens: 0.072,
    outputPer1MTokens: 0.287,
  },
  // International list price (verified 2026-10-28); cache read keeps the 20%
  // implicit-cache ratio.
  "qwen-max": {
    inputPer1MTokens: 1.6,
    outputPer1MTokens: 6.4,
    cacheReadPer1MTokens: 0.32,
  },
  "qwen-max-latest": {
    inputPer1MTokens: 1.04,
    outputPer1MTokens: 4.16,
    cacheReadPer1MTokens: 0.208,
  },

  // QwQ reasoning
  "qwq-plus": {
    inputPer1MTokens: 0.8,
    outputPer1MTokens: 2.4,
    reasoningPer1MTokens: 2.4,
  },
  "qwq-plus-latest": {
    inputPer1MTokens: 0.8,
    outputPer1MTokens: 2.4,
    reasoningPer1MTokens: 2.4,
  },

  // Vision-Language
  "qwen3-vl-plus": {
    inputPer1MTokens: 0.2,
    outputPer1MTokens: 1.6,
    cacheReadPer1MTokens: 0.02,
  },
  "qwen3-vl-flash": {
    inputPer1MTokens: 0.05,
    outputPer1MTokens: 0.4,
    cacheReadPer1MTokens: 0.005,
  },
  "qwen-vl-plus": {
    inputPer1MTokens: 0.1365,
    outputPer1MTokens: 0.4095,
    cacheReadPer1MTokens: 0.0273,
  },
  "qwen-vl-max": {
    inputPer1MTokens: 0.52,
    outputPer1MTokens: 2.08,
  },
  "qwen-vl-max-latest": {
    inputPer1MTokens: 0.52,
    outputPer1MTokens: 2.08,
  },

  // Omni (multimodal)
  "qwen3.5-omni-plus": {
    inputPer1MTokens: 1.4,
    audioInputPer1MTokens: 11,
    outputPer1MTokens: 8.3,
    audioOutputPer1MTokens: 44,
  },
  "qwen3.5-omni-flash": {
    inputPer1MTokens: 0.4,
    audioInputPer1MTokens: 3,
    outputPer1MTokens: 2.2,
    audioOutputPer1MTokens: 11.9,
  },
  "qwen3-omni-flash": {
    inputPer1MTokens: 0.43,
    outputPer1MTokens: 1.66,
  },

  // Coder
  "qwen3-coder-plus": {
    inputPer1MTokens: 1.0,
    outputPer1MTokens: 5,
    cacheReadPer1MTokens: 0.1,
  },
  "qwen3-coder-flash": {
    inputPer1MTokens: 0.3,
    outputPer1MTokens: 1.5,
  },

  // Qwen2.5 family (legacy, international rates)
  "qwen2.5-72b-instruct": {
    inputPer1MTokens: 0.36,
    outputPer1MTokens: 0.4,
  },
  "qwen2.5-32b-instruct": {
    inputPer1MTokens: 0.28,
    outputPer1MTokens: 0.56,
  },
  "qwen2.5-14b-instruct": {
    inputPer1MTokens: 0.28,
    outputPer1MTokens: 0.56,
  },
  "qwen2.5-7b-instruct": {
    inputPer1MTokens: 0.04,
    outputPer1MTokens: 0.1,
  },
  "qwen2.5-coder-32b-instruct": {
    inputPer1MTokens: 0.66,
    outputPer1MTokens: 1,
  },

  // Image generation — per Alibaba Model Studio docs (International/Singapore, USD)
  // Billed per successfully generated image; uniform across resolution/aspect ratio.
  // Multi-image fusion same rate as single; cost scales linearly with output count.
  "qwen-image": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.035,
  },
  "qwen-image-plus": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.03,
  },
  "qwen-image-max": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.075,
  },
  "qwen-image-2.0": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.035,
  },
  "qwen-image-2.0-pro": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.075,
  },

  // Image editing
  "qwen-image-edit": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.045,
  },
  "qwen-image-edit-plus": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.03,
  },
  "qwen-image-edit-max": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.075,
  },

  // Wan (Tongyi Wanxiang) — Text-to-Image
  "wan2.6-t2i": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.03,
  },
  "wan2.6-image": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.03,
  },
  "wan2.5-t2i-preview": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.03,
  },
  "wan2.5-i2i-preview": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.03,
  },
  "wan2.2-t2i-plus": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.05,
  },
  "wan2.2-t2i-flash": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.025,
  },
  "wan2.1-t2i-plus": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.05,
  },
  "wan2.1-t2i-turbo": {
    inputPer1MTokens: 0,
    outputPer1MTokens: 0,
    imageGenerationPerImage: 0.025,
  },
};
