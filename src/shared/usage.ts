import { sanitizeNonNegative } from "./cost";

/**
 * Token usage accepted by the calculators and trackers. Same shape as
 * {@link CompleteTokenUsage} (and the AI SDK's `LanguageModelUsage`), but
 * every field is optional, so usage from any SDK or raw API response can be mapped in
 * directly. Missing details are derived: `noCacheTokens` defaults to
 * `inputTokens - cacheReadTokens - cacheWriteTokens`, and `textTokens` to
 * `outputTokens - reasoningTokens`.
 */
export interface TokenUsage {
  /** All input tokens, cached and uncached. */
  inputTokens?: number | undefined;
  /** All output tokens, including reasoning tokens. */
  outputTokens?: number | undefined;
  totalTokens?: number | undefined;
  inputTokenDetails?: {
    noCacheTokens?: number | undefined;
    cacheReadTokens?: number | undefined;
    cacheWriteTokens?: number | undefined;
  };
  outputTokenDetails?: {
    textTokens?: number | undefined;
    reasoningTokens?: number | undefined;
  };
}

/**
 * Usage with every field present, as returned by the trackers. Mirrors the
 * AI SDK's `LanguageModelUsage` (minus the optional provider `raw` payload)
 * and is assignable both ways.
 */
export interface CompleteTokenUsage {
  inputTokens: number | undefined;
  inputTokenDetails: {
    noCacheTokens: number | undefined;
    cacheReadTokens: number | undefined;
    cacheWriteTokens: number | undefined;
  };
  outputTokens: number | undefined;
  outputTokenDetails: {
    textTokens: number | undefined;
    reasoningTokens: number | undefined;
  };
  totalTokens: number | undefined;
}

export interface UsageTokenDetails {
  noCacheTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  textTokens: number;
  reasoningTokens: number;
  totalInputTokens: number;
}

export interface UsageTokenTotals {
  noCacheTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  textTokens: number;
  reasoningTokens: number;
}

export function createEmptyUsageTotals(): UsageTokenTotals {
  return {
    noCacheTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    textTokens: 0,
    reasoningTokens: 0,
  };
}

export function addUsageToTotals(
  totals: UsageTokenTotals,
  usage: TokenUsage,
): void {
  const details = getUsageTokenDetails(usage);
  totals.noCacheTokens += details.noCacheTokens;
  totals.cacheReadTokens += details.cacheReadTokens;
  totals.cacheWriteTokens += details.cacheWriteTokens;
  totals.textTokens += details.textTokens;
  totals.reasoningTokens += details.reasoningTokens;
}

export function totalsToUsage(totals: UsageTokenTotals): CompleteTokenUsage {
  const inputTokens =
    totals.noCacheTokens + totals.cacheReadTokens + totals.cacheWriteTokens;
  const outputTokens = totals.textTokens + totals.reasoningTokens;

  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    inputTokenDetails: {
      noCacheTokens: totals.noCacheTokens,
      cacheReadTokens: totals.cacheReadTokens,
      cacheWriteTokens: totals.cacheWriteTokens,
    },
    outputTokenDetails: {
      textTokens: totals.textTokens,
      reasoningTokens: totals.reasoningTokens,
    },
  };
}

/** AI SDK 7 removed the deprecated top-level `cachedInputTokens` and
 * `reasoningTokens` fields from `LanguageModelUsage` — that data now lives in
 * `inputTokenDetails` / `outputTokenDetails`. Usage objects produced by AI SDK
 * 6 (or by providers that still set the legacy fields) may populate them at
 * runtime, so we read them defensively via a structural cast to stay
 * backward compatible without referencing the removed type members. */
function legacyUsageField(
  usage: TokenUsage,
  key: "cachedInputTokens" | "reasoningTokens",
): number | undefined {
  const value = (usage as Record<string, unknown>)[key];
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function getUsageTokenDetails(
  usage: TokenUsage,
): UsageTokenDetails {
  if (!usage || typeof usage !== "object") {
    return {
      noCacheTokens: 0,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
      textTokens: 0,
      reasoningTokens: 0,
      totalInputTokens: 0,
    };
  }

  const inputDetails = usage.inputTokenDetails;
  const outputDetails = usage.outputTokenDetails;

  // Cache read: prefer details, fall back to legacy top-level cachedInputTokens
  const cacheReadTokens = sanitizeNonNegative(
    inputDetails?.cacheReadTokens ?? legacyUsageField(usage, "cachedInputTokens"),
  );
  const cacheWriteTokens = sanitizeNonNegative(inputDetails?.cacheWriteTokens);

  // noCacheTokens: prefer details. If details exist but noCacheTokens is
  // undefined (some providers populate only cacheRead), derive from
  // inputTokens - cacheRead - cacheWrite. If no details at all, use inputTokens.
  // Always clamp to finite ≥0: providers can report negatives when cache > prompt.
  const reportedInput = sanitizeNonNegative(usage.inputTokens);
  let noCacheTokens: number;
  if (inputDetails?.noCacheTokens !== undefined) {
    noCacheTokens = sanitizeNonNegative(inputDetails.noCacheTokens);
  } else if (usage.inputTokens !== undefined) {
    noCacheTokens = sanitizeNonNegative(
      reportedInput - cacheReadTokens - cacheWriteTokens,
    );
  } else {
    noCacheTokens = 0;
  }

  // reasoningTokens: prefer details, fall back to legacy top-level
  const reasoningTokens = sanitizeNonNegative(
    outputDetails?.reasoningTokens ?? legacyUsageField(usage, "reasoningTokens"),
  );

  // textTokens: prefer details. If details exist but textTokens is undefined,
  // derive from outputTokens - reasoningTokens. If no details, use outputTokens.
  const reportedOutput = sanitizeNonNegative(usage.outputTokens);
  let textTokens: number;
  if (outputDetails?.textTokens !== undefined) {
    textTokens = sanitizeNonNegative(outputDetails.textTokens);
  } else if (usage.outputTokens !== undefined) {
    textTokens = sanitizeNonNegative(reportedOutput - reasoningTokens);
  } else {
    textTokens = 0;
  }

  // Total input for long-context threshold check. Use the larger of:
  // - reported inputTokens
  // - sum of components (in case inputTokens is stale or undercounts)
  const componentSum = noCacheTokens + cacheReadTokens + cacheWriteTokens;
  const totalInputTokens = Math.max(reportedInput, componentSum);

  return {
    noCacheTokens,
    cacheReadTokens,
    cacheWriteTokens,
    textTokens,
    reasoningTokens,
    totalInputTokens,
  };
}
