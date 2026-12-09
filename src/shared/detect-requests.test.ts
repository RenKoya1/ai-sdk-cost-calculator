import { describe, it, expect } from "vitest";
import { detectRequestsFromResult, type ResultWithToolCalls } from "./detect-requests";

function groundedResult(
  metadata: Record<string, unknown>,
  namespace: "google" | "googleVertex" | "vertex" = "google",
): ResultWithToolCalls {
  return {
    providerMetadata: {
      [namespace]: { groundingMetadata: metadata },
    },
  } as ResultWithToolCalls;
}

describe("detectRequestsFromResult — Google Search grounding billing", () => {
  const threeQueries = { webSearchQueries: ["a", "b", "c"] };

  it("Gemini 3 family is billed per individual search query", () => {
    const { webSearchRequests } = detectRequestsFromResult(groundedResult(threeQueries), {
      model: "gemini-3-pro-preview",
    });
    expect(webSearchRequests).toBe(3);
  });

  it("Gemini 3.x ids also count per query", () => {
    const { webSearchRequests } = detectRequestsFromResult(groundedResult(threeQueries), {
      model: "gemini-3.1-flash",
    });
    expect(webSearchRequests).toBe(3);
  });

  it.each(["gemini-4-carbon", "gemini-4-live", "gemini-nano-banana-3"])(
    "Gemini 4 and Nano Banana (%s) also count per query",
    (model) => {
      const { webSearchRequests } = detectRequestsFromResult(groundedResult(threeQueries), { model });
      expect(webSearchRequests).toBe(3);
    },
  );

  it("Gemini 2.5 family is billed once per grounded prompt regardless of query count", () => {
    const { webSearchRequests } = detectRequestsFromResult(groundedResult(threeQueries), {
      model: "gemini-2.5-flash",
    });
    expect(webSearchRequests).toBe(1);
  });

  it("Gemini 2.0 / 1.5 families are also per grounded prompt", () => {
    for (const model of ["gemini-2.0-flash", "gemini-1.5-pro"]) {
      const { webSearchRequests } = detectRequestsFromResult(groundedResult(threeQueries), { model });
      expect(webSearchRequests).toBe(1);
    }
  });

  it("counts a grounded prompt with no enumerated queries (2.5) via groundingChunks", () => {
    const { webSearchRequests } = detectRequestsFromResult(
      groundedResult({ groundingChunks: [{ web: { uri: "https://x" } }] }),
      { model: "gemini-2.5-flash" },
    );
    expect(webSearchRequests).toBe(1);
  });

  it("counts a Gemini 3 grounded prompt with no enumerated queries as one use", () => {
    const { webSearchRequests } = detectRequestsFromResult(
      groundedResult({ webSearchQueries: [], searchEntryPoint: { renderedContent: "<div/>" } }),
      { model: "gemini-3-pro" },
    );
    expect(webSearchRequests).toBe(1);
  });

  it("Gemini 3 does not double-count a grounded prompt that also surfaces as a tool call", () => {
    const result = {
      steps: [{ toolCalls: [{ toolName: "googleSearch" }] }],
      providerMetadata: { google: { groundingMetadata: threeQueries } },
    } as ResultWithToolCalls;
    const { webSearchRequests } = detectRequestsFromResult(result, {
      model: "gemini-3-pro",
    });
    // 3 queries, not 1 (tool call) + 3 (queries)
    expect(webSearchRequests).toBe(3);
  });

  it("defaults to the conservative per-prompt count when model is omitted", () => {
    const { webSearchRequests } = detectRequestsFromResult(groundedResult(threeQueries));
    expect(webSearchRequests).toBe(1);
  });

  it("does not count web search when no grounding signal is present", () => {
    const { webSearchRequests } = detectRequestsFromResult(groundedResult({}), {
      model: "gemini-2.5-flash",
    });
    expect(webSearchRequests).toBe(0);
  });

  it("detects grounding under the Vertex `vertex` namespace (not `google`)", () => {
    const { webSearchRequests } = detectRequestsFromResult(
      groundedResult(threeQueries, "vertex"),
      { model: "gemini-2.5-pro" },
    );
    expect(webSearchRequests).toBe(1);
  });

  it("detects grounding under the Vertex `googleVertex` namespace", () => {
    const { webSearchRequests } = detectRequestsFromResult(
      groundedResult(threeQueries, "googleVertex"),
      { model: "gemini-3-pro" },
    );
    // Gemini 3 on Vertex is still billed per query
    expect(webSearchRequests).toBe(3);
  });
});

describe("detectRequestsFromResult — AI SDK v7 aggregated tool calls", () => {
  it("does not count top-level toolCalls again when steps are present", () => {
    const call = { toolName: "web_search" };
    const result = {
      // AI SDK v7 exposes the same call in the all-step aggregate and its step.
      toolCalls: [call],
      steps: [{ toolCalls: [call] }],
    } as ResultWithToolCalls;

    expect(detectRequestsFromResult(result).webSearchRequests).toBe(1);
  });

  it("counts each call once across multiple steps", () => {
    const first = { toolName: "web_search" };
    const second = { toolName: "web_search" };
    const result = {
      toolCalls: [first, second],
      steps: [{ toolCalls: [first] }, { toolCalls: [second] }],
    } as ResultWithToolCalls;

    expect(detectRequestsFromResult(result).webSearchRequests).toBe(2);
  });

  it("falls back to top-level toolCalls when no steps are available", () => {
    const result = {
      toolCalls: [{ toolName: "web_search" }],
    } as ResultWithToolCalls;

    expect(detectRequestsFromResult(result).webSearchRequests).toBe(1);
  });

  it("matches custom tool names case-insensitively alongside defaults", () => {
    const result = {
      steps: [
        {
          toolCalls: [
            { toolName: "My_Custom_Search_Tool" },
            { toolName: "WEB_SEARCH" },
            { toolName: "render_art_tool" },
          ],
        },
      ],
    } as ResultWithToolCalls;

    const detected = detectRequestsFromResult(result, {
      webSearchTools: ["custom_search"],
      imageGenerationTools: ["render_art"],
    });
    expect(detected.webSearchRequests).toBe(2);
    expect(detected.imageGenerations).toBe(1);
  });

  it("returns all zeros quickly when there are no tool calls, files, or metadata", () => {
    expect(detectRequestsFromResult({ steps: [{ toolCalls: [] }] } as ResultWithToolCalls)).toEqual({
      webSearchRequests: 0,
      googleMapsRequests: 0,
      xSearchRequests: 0,
      codeExecutionRequests: 0,
      documentSearchRequests: 0,
      collectionsSearchRequests: 0,
      imageGenerations: 0,
    });
  });
});
