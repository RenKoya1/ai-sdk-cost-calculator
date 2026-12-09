/**
 * Type-level compatibility with the Vercel AI SDK.
 *
 * The package declares its own structural types instead of importing `ai`, so
 * nothing here runs: `npm run typecheck` fails if an AI SDK update stops these
 * assignments from compiling. `ai` is only a devDependency.
 */
import type {
  EmbedResult,
  GenerateTextResult,
  LanguageModel,
  LanguageModelUsage,
  StreamTextResult,
  generateText as GenerateText,
  streamText as StreamText,
} from "ai";
import { describe, expect, it } from "vitest";
import {
  calculateCost,
  calculateEmbeddingCost,
  calculateStreamCost,
  createCostAwareAI,
  createCostTracker,
  createTracker,
  detectRequestsFromResult,
  getCost,
  withCost,
  type CompleteTokenUsage,
  type ModelLike,
  type ResultWithToolCalls,
  type TokenUsage,
} from "./index";

declare const sdkUsage: LanguageModelUsage;
declare const sdkModel: LanguageModel;
declare const sdkResult: GenerateTextResult<any, any, any>;
declare const sdkStream: StreamTextResult<any, any, any>;
declare const sdkEmbed: EmbedResult;
declare const generateText: typeof GenerateText;

// Interface-typed calls and steps from other clients.
interface MyCall {
  name: string;
  id: string;
}
interface MyStep {
  toolCalls: MyCall[];
  note: string;
}
declare const myCalls: MyCall[];
declare const mySteps: MyStep[];
interface MyFile {
  mediaType: string;
  bytes: Uint8Array;
}
interface MyMetadata {
  google: { groundingMetadata: { webSearchQueries: string[] } };
}
declare const myFiles: MyFile[];
declare const myMetadata: MyMetadata;
declare const streamText: typeof StreamText;

// Defined, never called.
export function aiSdkCompat(): void {
  // Usage: AI SDK -> ours, and ours -> AI SDK.
  const complete: CompleteTokenUsage = sdkUsage;
  const partial: TokenUsage = sdkUsage;
  const back: LanguageModelUsage = complete;
  const tracked: LanguageModelUsage | undefined = createTracker().getAllCosts()[0]?.usage;
  const streamed: LanguageModelUsage = createCostTracker({ model: "gpt-4o" }).getTotalUsage();
  void partial;
  void tracked;
  void streamed;

  // Models: string ids and provider instances.
  const model: ModelLike = sdkModel;
  calculateCost({ model: sdkModel, usage: sdkUsage });
  getCost(sdkModel, sdkUsage);
  createTracker().add(model, sdkUsage);

  // Results, streams and embeddings.
  const result: ResultWithToolCalls = sdkResult;
  detectRequestsFromResult(sdkResult);
  void result;
  // Hand-built results may carry the SDK's other fields.
  detectRequestsFromResult({
    toolCalls: [{ type: "tool-call", toolCallId: "1", toolName: "web_search", input: {} }],
    steps: [{ text: "", toolCalls: [{ toolCallId: "1", toolName: "web_search", input: {} }] }],
    files: [{ mediaType: "image/png", base64: "", uint8Array: new Uint8Array() }],
  });
  detectRequestsFromResult({ toolCalls: myCalls, steps: mySteps, files: myFiles, providerMetadata: myMetadata });
  void calculateStreamCost(sdkStream, { model: sdkModel });
  calculateEmbeddingCost({ model: "text-embedding-3-small", usage: sdkEmbed.usage });

  // Callbacks plug into generateText / streamText.
  const ai = createCostAwareAI();
  void generateText({ model: sdkModel, prompt: "", onFinish: withCost(sdkModel) });
  void generateText({ model: sdkModel, prompt: "", onFinish: ai.onFinish(sdkModel) });
  void generateText({ model: sdkModel, prompt: "", onFinish: createTracker().onFinish(sdkModel) });
  streamText({ model: sdkModel, prompt: "", onFinish: withCost(sdkModel) });
  streamText({ model: sdkModel, prompt: "", onFinish: createTracker().onFinish(sdkModel) });
}

describe("AI SDK type compatibility", () => {
  it("is checked by tsc (npm run typecheck)", () => {
    expect(typeof aiSdkCompat).toBe("function");
  });
});
