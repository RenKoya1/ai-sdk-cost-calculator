/**
 * Utility for auto-detecting web search, Google Maps and image generation
 * requests from `generateText` / `streamText`-style results
 */

import { getModelId, type ModelLike } from "./model";

/** Default web search tool names across providers */
export const DEFAULT_WEB_SEARCH_TOOLS = [
  "web_search",
  "webSearch",
  "google_search",
  "googleSearch",
  "grounding",
  "web_search_preview",
  "tavily_search",
  "brave_search",
  "bing_search",
  "duckduckgo_search",
];

/** Default Google Maps tool names */
export const DEFAULT_GOOGLE_MAPS_TOOLS = [
  "google_maps",
  "googleMaps",
  "place_search",
  "placeSearch",
  "geocode",
  "places",
];

/** Default image generation tool names */
export const DEFAULT_IMAGE_GENERATION_TOOLS = [
  "generate_image",
  "generateImage",
  "image_generation",
  "imageGeneration",
  "create_image",
  "createImage",
  "dall_e",
  "dalle",
  "imagen",
  "stable_diffusion",
  "text_to_image",
  "textToImage",
];

/** Default xAI X Search tool names */
export const DEFAULT_X_SEARCH_TOOLS = [
  "x_search",
  "xSearch",
  "twitter_search",
  "twitterSearch",
  "x_posts",
  "xPosts",
];

/** Default xAI Code Execution tool names */
export const DEFAULT_CODE_EXECUTION_TOOLS = [
  "code_execution",
  "codeExecution",
  "execute_code",
  "executeCode",
  "python",
  "run_code",
  "runCode",
];

/** Default xAI Document Search tool names */
export const DEFAULT_DOCUMENT_SEARCH_TOOLS = [
  "document_search",
  "documentSearch",
  "search_documents",
  "searchDocuments",
  "file_search",
  "fileSearch",
];

/** Default xAI Collections Search tool names */
export const DEFAULT_COLLECTIONS_SEARCH_TOOLS = [
  "collections_search",
  "collectionsSearch",
  "search_collections",
  "searchCollections",
  "knowledge_base",
  "knowledgeBase",
];

export interface DetectedRequests {
  webSearchRequests: number;
  googleMapsRequests: number;
  xSearchRequests: number;
  codeExecutionRequests: number;
  documentSearchRequests: number;
  collectionsSearchRequests: number;
  imageGenerations: number;
}

export interface DetectOptions {
  /** Additional tool names to count as web search (added to defaults) */
  webSearchTools?: string[];
  /** Additional tool names to count as Google Maps (added to defaults) */
  googleMapsTools?: string[];
  /** Additional tool names to count as X Search (added to defaults) */
  xSearchTools?: string[];
  /** Additional tool names to count as Code Execution (added to defaults) */
  codeExecutionTools?: string[];
  /** Additional tool names to count as Document Search (added to defaults) */
  documentSearchTools?: string[];
  /** Additional tool names to count as Collections Search (added to defaults) */
  collectionsSearchTools?: string[];
  /** Additional tool names to count as image generation (added to defaults) */
  imageGenerationTools?: string[];
  /**
   * Model used for the request. Required to bill Google Search grounding
   * correctly: Gemini 3 and newer are charged per individual search query,
   * while Gemini 2.5/2.0/1.5 (and the same models on Vertex AI) are charged
   * once per grounded prompt regardless of how many queries the model issued.
   * When omitted, grounding defaults to the conservative per-prompt count.
   */
  model?: ModelLike;
}

/**
 * Google Search grounding billing differs by model family:
 *   - Gemini 3 and newer (Gemini 4, Nano Banana): billed per individual
 *     search query
 *   - Gemini 2.5 / 2.0 / 1.5 (incl. Vertex AI): billed per grounded prompt
 * See https://aistudio.google.com/docs/pricing.
 */
const PER_QUERY_GROUNDING_MODEL = /^gemini-([3-9]|\d{2,}|nano-banana)/;

function billsGroundingPerQuery(model: ModelLike | undefined): boolean {
  if (!model) return false;
  return PER_QUERY_GROUNDING_MODEL.test(getModelId(model));
}

/*
 * The detection shapes below end in `readonly [key: string]: any` so objects
 * carrying other fields (`toolCallId`, `input`, `base64`, ...) are accepted,
 * literals and interface-typed values alike. An `unknown` index signature
 * would reject interfaces such as the AI SDK's `GeneratedFile`.
 */

/** Tool call fields detection reads: AI SDK calls carry `toolName`; `name`
 * and `type` cover other client shapes. */
export interface DetectableToolCall {
  toolName?: string | undefined;
  name?: string | undefined;
  type?: string | undefined;
  readonly [key: string]: any;
}

/** A step of a multi-step result. */
export interface DetectableStep {
  toolCalls?: ReadonlyArray<DetectableToolCall | undefined> | undefined;
  readonly [key: string]: any;
}

type ToolCall = DetectableToolCall;

interface GroundingMetadata {
  webSearchQueries?: unknown[];
  searchEntryPoint?: unknown;
  groundingChunks?: unknown[];
  groundingSupports?: unknown[];
  // Maps grounding signals (best-effort; Google has not stabilized field names)
  googleMapsWidgetContextToken?: unknown;
  mapsGroundingMetadata?: unknown;
  placeAnnotations?: unknown[];
}

interface GroundingNamespace {
  groundingMetadata?: GroundingMetadata;
}

/**
 * Typed view over loosely-typed provider metadata (the AI SDK's
 * `Record<string, JSONObject>`) for the grounding namespaces we read:
 * @ai-sdk/google emits grounding under `google`; @ai-sdk/google-vertex emits
 * under both `googleVertex` (current) and `vertex` (legacy) — never `google`.
 */
interface GroundingProviderMetadata {
  google?: GroundingNamespace;
  googleVertex?: GroundingNamespace;
  vertex?: GroundingNamespace;
}

/** File fields detection reads: `mediaType`, or legacy `mimeType`. */
interface GeneratedFileLike {
  mediaType?: string | undefined;
  mimeType?: string | undefined;
  readonly [key: string]: any;
}

/**
 * The parts of a `generateText` / `streamText`-style result that detection
 * reads. Every field is optional. An AI SDK result is assignable as is, and a
 * hand-built object works too, such as
 * `{ steps: [{ toolCalls: [{ toolName: "web_search" }] }] }`.
 */
export interface ResultWithToolCalls {
  /** Tool calls. Ignored when `steps` is present (AI SDK 7 aggregates every
   * step's calls here, so counting both would double count). */
  toolCalls?: ReadonlyArray<DetectableToolCall | undefined> | undefined;
  /** Per-step results; tool calls are counted from each step. */
  steps?: ReadonlyArray<DetectableStep | undefined> | undefined;
  /** Generated files; each `image/*` file counts as one image generation. */
  files?: ReadonlyArray<GeneratedFileLike | undefined> | undefined;
  /** Provider metadata, read for Google Search / Maps grounding. */
  providerMetadata?: object | undefined;
  /** AI SDK <5 name for `providerMetadata`, read as a fallback. */
  experimental_providerMetadata?: object | undefined;
}

function getToolName(toolCall: ToolCall): string | undefined {
  return toolCall.toolName ?? toolCall.name ?? toolCall.type;
}

type CountField = keyof DetectedRequests;

interface MatcherEntry {
  readonly tools: readonly string[];
  readonly field: CountField;
}

function toLowerList(tools: readonly string[]): readonly string[] {
  const out: string[] = [];
  for (let i = 0; i < tools.length; i++) {
    const t = tools[i];
    if (typeof t === "string" && t.trim().length > 0) {
      out.push(t.toLowerCase());
    }
  }
  return out;
}

const DEFAULT_MATCHERS: readonly MatcherEntry[] = [
  { tools: toLowerList(DEFAULT_WEB_SEARCH_TOOLS), field: "webSearchRequests" },
  { tools: toLowerList(DEFAULT_GOOGLE_MAPS_TOOLS), field: "googleMapsRequests" },
  { tools: toLowerList(DEFAULT_X_SEARCH_TOOLS), field: "xSearchRequests" },
  { tools: toLowerList(DEFAULT_CODE_EXECUTION_TOOLS), field: "codeExecutionRequests" },
  { tools: toLowerList(DEFAULT_DOCUMENT_SEARCH_TOOLS), field: "documentSearchRequests" },
  { tools: toLowerList(DEFAULT_COLLECTIONS_SEARCH_TOOLS), field: "collectionsSearchRequests" },
  { tools: toLowerList(DEFAULT_IMAGE_GENERATION_TOOLS), field: "imageGenerations" },
];

function getMatchers(options: DetectOptions | undefined): readonly MatcherEntry[] {
  if (
    !options ||
    (!options.webSearchTools?.length &&
      !options.googleMapsTools?.length &&
      !options.xSearchTools?.length &&
      !options.codeExecutionTools?.length &&
      !options.documentSearchTools?.length &&
      !options.collectionsSearchTools?.length &&
      !options.imageGenerationTools?.length)
  ) {
    return DEFAULT_MATCHERS;
  }

  const customByIndex: ReadonlyArray<readonly string[] | undefined> = [
    options.webSearchTools,
    options.googleMapsTools,
    options.xSearchTools,
    options.codeExecutionTools,
    options.documentSearchTools,
    options.collectionsSearchTools,
    options.imageGenerationTools,
  ];

  return DEFAULT_MATCHERS.map((entry, idx) => {
    const custom = customByIndex[idx];
    if (!custom || custom.length === 0) return entry;
    return {
      tools: [...entry.tools, ...toLowerList(custom)],
      field: entry.field,
    };
  });
}

function matchesAnyTool(lowerName: string, tools: readonly string[]): boolean {
  for (let i = 0; i < tools.length; i++) {
    if (lowerName.includes(tools[i])) return true;
  }
  return false;
}

function countToolCalls(
  toolCalls: ReadonlyArray<ToolCall | undefined> | undefined,
  matchers: readonly MatcherEntry[],
  counts: DetectedRequests,
): void {
  if (!Array.isArray(toolCalls) || toolCalls.length === 0) return;
  for (let i = 0; i < toolCalls.length; i++) {
    const toolCall = toolCalls[i];
    if (!toolCall) continue;
    const name = getToolName(toolCall);
    if (!name) continue;
    const lower = name.toLowerCase();
    for (let j = 0; j < matchers.length; j++) {
      const entry = matchers[j];
      if (matchesAnyTool(lower, entry.tools)) {
        counts[entry.field]++;
        break;
      }
    }
  }
}

function hasAnyToolCalls(result: ResultWithToolCalls): boolean {
  if (Array.isArray(result.steps) && result.steps.length > 0) {
    for (let i = 0; i < result.steps.length; i++) {
      const tc = result.steps[i]?.toolCalls;
      if (Array.isArray(tc) && tc.length > 0) return true;
    }
    return false;
  }
  return Array.isArray(result.toolCalls) && result.toolCalls.length > 0;
}

/**
 * Detects web search, Google Maps, and image generation requests from an AI SDK result object.
 *
 * Supports:
 * - Tool calls (toolCalls array)
 * - Multi-step generations (steps array)
 * - Google Gemini grounding metadata: @ai-sdk/google under `google`, and
 *   @ai-sdk/google-vertex under `googleVertex` / `vertex` (Vertex never uses `google`)
 *
 * Pass `options.model` so Google Search grounding is billed per the model's
 * family: Gemini 3 is charged per search query, while Gemini 2.5/2.0/1.5 (and
 * the same models on Vertex AI) are charged once per grounded prompt.
 *
 * @example
 * ```typescript
 * const result = await generateText({
 *   model: google("gemini-2.0-flash"),
 *   prompt: "What's the weather today?",
 *   tools: { web_search: webSearchTool },
 * });
 *
 * // Pass the model for correct grounding billing
 * const { webSearchRequests, googleMapsRequests, imageGenerations } =
 *   detectRequestsFromResult(result, { model: "gemini-2.0-flash" });
 *
 * // Or add custom tool names
 * const detected = detectRequestsFromResult(result, {
 *   model: "gemini-2.0-flash",
 *   webSearchTools: ["my_search_tool", "custom_search"],
 *   googleMapsTools: ["location_finder"],
 *   imageGenerationTools: ["my_image_gen"],
 * });
 * ```
 */
export function detectRequestsFromResult(
  result: ResultWithToolCalls,
  options?: DetectOptions,
): DetectedRequests {
  const counts: DetectedRequests = {
    webSearchRequests: 0,
    googleMapsRequests: 0,
    xSearchRequests: 0,
    codeExecutionRequests: 0,
    documentSearchRequests: 0,
    collectionsSearchRequests: 0,
    imageGenerations: 0,
  };

  if (!result || typeof result !== "object") {
    return counts;
  }

  // AI SDK v7 aggregates every step's tool calls into result.toolCalls. Count
  // exactly one representation: prefer the authoritative per-step arrays when
  // present, and fall back to the top-level array for single-step/legacy result
  // shapes. Counting both makes every v7 tool call appear twice.
  if (hasAnyToolCalls(result)) {
    const matchers = getMatchers(options);
    if (Array.isArray(result.steps) && result.steps.length > 0) {
      for (let i = 0; i < result.steps.length; i++) {
        const step = result.steps[i];
        if (!step) continue;
        countToolCalls(step.toolCalls, matchers, counts);
      }
    } else {
      countToolCalls(result.toolCalls, matchers, counts);
    }
  }

  // Native image generation (e.g., Gemini Image models) returns images via
  // result.files rather than tool calls. Count files with image mediaType.
  if (Array.isArray(result.files)) {
    for (const rawFile of result.files) {
      if (!rawFile) continue;
      const file: GeneratedFileLike = rawFile;
      const mt = file.mediaType ?? file.mimeType;
      if (typeof mt === "string" && mt.startsWith("image/")) {
        counts.imageGenerations++;
      }
    }
  }

  // Google Gemini grounding metadata. The provider metadata namespace differs
  // by AI SDK provider: @ai-sdk/google writes under `google`, while
  // @ai-sdk/google-vertex writes under `googleVertex` (current) and `vertex`
  // (legacy) — never `google`. Check all three so Vertex grounding is detected.
  // AI SDK types providerMetadata loosely as Record<string, JSONObject>; narrow
  // to the grounding namespaces we read.
  const providerMetadata = (result.experimental_providerMetadata ??
    result.providerMetadata) as GroundingProviderMetadata | undefined;
  const grounding =
    providerMetadata?.google?.groundingMetadata ??
    providerMetadata?.googleVertex?.groundingMetadata ??
    providerMetadata?.vertex?.groundingMetadata;
  if (grounding) {
    const queryCount = Array.isArray(grounding.webSearchQueries)
      ? grounding.webSearchQueries.length
      : 0;
    // A prompt counts as grounded if any web-search signal is present.
    const grounded =
      queryCount > 0 ||
      grounding.searchEntryPoint != null ||
      (Array.isArray(grounding.groundingChunks) && grounding.groundingChunks.length > 0) ||
      (Array.isArray(grounding.groundingSupports) && grounding.groundingSupports.length > 0);

    if (billsGroundingPerQuery(options?.model)) {
      // Gemini 3 family: charged for each individual search query. The grounding
      // metadata is authoritative for this grounding activity, so take the
      // larger of the enumerated query count and any tool-call count rather than
      // summing — summing would double-count a single grounded prompt that also
      // surfaced as a `googleSearch`/`grounding` tool call.
      if (queryCount > 0) {
        counts.webSearchRequests = Math.max(counts.webSearchRequests, queryCount);
      } else if (grounded && counts.webSearchRequests === 0) {
        // Grounded but no enumerated queries — still one billable use.
        counts.webSearchRequests = 1;
      }
    } else if (grounded && counts.webSearchRequests === 0) {
      // Gemini 2.5/2.0/1.5 (and Vertex): one billable charge per grounded
      // prompt, regardless of how many queries the model issued internally.
      counts.webSearchRequests = 1;
    }
    // Maps grounding: any of these signals indicates the prompt was grounded
    // with Google Maps. Count one billable request per grounded prompt.
    const hasMapsSignal =
      grounding.googleMapsWidgetContextToken != null ||
      grounding.mapsGroundingMetadata != null ||
      (Array.isArray(grounding.placeAnnotations) && grounding.placeAnnotations.length > 0);
    if (hasMapsSignal && counts.googleMapsRequests === 0) {
      counts.googleMapsRequests = 1;
    }
  }

  return counts;
}

/**
 * Creates options with auto-detected web search, Google Maps, and image generation requests.
 * Merges detected counts with any manually specified counts.
 *
 * @example
 * ```typescript
 * const result = await generateText({
 *   model: google("gemini-2.0-flash"),
 *   prompt: "Find coffee shops near Tokyo Station",
 * });
 *
 * const cost = calculateCost({
 *   model: "gemini-2.0-flash",
 *   usage: result.usage,
 *   ...withDetectedRequests(result, { model: "gemini-2.0-flash" }),
 * });
 *
 * // With custom tool names
 * const cost2 = calculateCost({
 *   model: "gemini-2.0-flash",
 *   usage: result.usage,
 *   ...withDetectedRequests(result, {
 *     model: "gemini-2.0-flash",
 *     webSearchTools: ["my_search"],
 *     imageGenerationTools: ["my_image_gen"],
 *   }),
 * });
 * ```
 */
export function withDetectedRequests(
  result: ResultWithToolCalls,
  options?: DetectOptions & {
    webSearchRequests?: number;
    googleMapsRequests?: number;
    xSearchRequests?: number;
    codeExecutionRequests?: number;
    documentSearchRequests?: number;
    collectionsSearchRequests?: number;
    imageGenerations?: number;
  },
): DetectedRequests {
  const detected = detectRequestsFromResult(result, options);
  return {
    webSearchRequests: options?.webSearchRequests ?? detected.webSearchRequests,
    googleMapsRequests: options?.googleMapsRequests ?? detected.googleMapsRequests,
    xSearchRequests: options?.xSearchRequests ?? detected.xSearchRequests,
    codeExecutionRequests: options?.codeExecutionRequests ?? detected.codeExecutionRequests,
    documentSearchRequests: options?.documentSearchRequests ?? detected.documentSearchRequests,
    collectionsSearchRequests: options?.collectionsSearchRequests ?? detected.collectionsSearchRequests,
    imageGenerations: options?.imageGenerations ?? detected.imageGenerations,
  };
}
