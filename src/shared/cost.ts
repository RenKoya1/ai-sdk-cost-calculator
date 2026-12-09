import {
  COST_COMPONENT_FIELDS,
  type CostBreakdown,
} from "../core/types";

const MICRO_DOLLARS = 1_000_000;

/** Clamp non-finite, NaN, and negative numbers to 0. */
export function sanitizeNonNegative(value: number | undefined): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : 0;
}

/** Validate that a caller-supplied scalar (e.g. multiplier, USD amount) is finite and ≥0. */
export function assertFiniteNonNegative(value: number, name: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new RangeError(
      `${name} must be a finite non-negative number, got ${String(value)}.`,
    );
  }
  return value;
}

export function roundToMicroDollars(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const rounded = Math.round(value * MICRO_DOLLARS) / MICRO_DOLLARS;
  return rounded === 0 ? 0 : rounded;
}

export function emptyCostBreakdown(): CostBreakdown {
  return {
    inputCost: 0,
    outputCost: 0,
    cacheReadCost: 0,
    cacheWriteCost: 0,
    cacheStorageCost: 0,
    reasoningCost: 0,
    audioInputCost: 0,
    audioOutputCost: 0,
    imageInputCost: 0,
    videoInputCost: 0,
    webSearchCost: 0,
    googleMapsCost: 0,
    xSearchCost: 0,
    codeExecutionCost: 0,
    documentSearchCost: 0,
    collectionsSearchCost: 0,
    imageGenerationCost: 0,
    videoGenerationCost: 0,
    speechCost: 0,
    transcriptionCost: 0,
    sessionCost: 0,
    additionalCost: 0,
    totalCost: 0,
    currency: "USD",
    isLongContext: false,
  };
}

export function roundCostBreakdown(cost: CostBreakdown): CostBreakdown {
  return {
    inputCost: roundToMicroDollars(cost.inputCost),
    outputCost: roundToMicroDollars(cost.outputCost),
    cacheReadCost: roundToMicroDollars(cost.cacheReadCost),
    cacheWriteCost: roundToMicroDollars(cost.cacheWriteCost),
    cacheStorageCost: roundToMicroDollars(cost.cacheStorageCost),
    reasoningCost: roundToMicroDollars(cost.reasoningCost),
    audioInputCost: roundToMicroDollars(cost.audioInputCost),
    audioOutputCost: roundToMicroDollars(cost.audioOutputCost),
    imageInputCost: roundToMicroDollars(cost.imageInputCost),
    videoInputCost: roundToMicroDollars(cost.videoInputCost),
    webSearchCost: roundToMicroDollars(cost.webSearchCost),
    googleMapsCost: roundToMicroDollars(cost.googleMapsCost),
    xSearchCost: roundToMicroDollars(cost.xSearchCost),
    codeExecutionCost: roundToMicroDollars(cost.codeExecutionCost),
    documentSearchCost: roundToMicroDollars(cost.documentSearchCost),
    collectionsSearchCost: roundToMicroDollars(cost.collectionsSearchCost),
    imageGenerationCost: roundToMicroDollars(cost.imageGenerationCost),
    videoGenerationCost: roundToMicroDollars(cost.videoGenerationCost),
    speechCost: roundToMicroDollars(cost.speechCost),
    transcriptionCost: roundToMicroDollars(cost.transcriptionCost),
    sessionCost: roundToMicroDollars(cost.sessionCost),
    additionalCost: roundToMicroDollars(cost.additionalCost),
    totalCost: roundToMicroDollars(cost.totalCost),
    currency: "USD",
    isLongContext: cost.isLongContext,
  };
}

export function multiplyCostBreakdown(
  cost: CostBreakdown,
  multiplier: number,
): CostBreakdown {
  assertFiniteNonNegative(multiplier, "costMultiplier");
  return {
    inputCost: roundToMicroDollars(cost.inputCost * multiplier),
    outputCost: roundToMicroDollars(cost.outputCost * multiplier),
    cacheReadCost: roundToMicroDollars(cost.cacheReadCost * multiplier),
    cacheWriteCost: roundToMicroDollars(cost.cacheWriteCost * multiplier),
    cacheStorageCost: roundToMicroDollars(cost.cacheStorageCost * multiplier),
    reasoningCost: roundToMicroDollars(cost.reasoningCost * multiplier),
    audioInputCost: roundToMicroDollars(cost.audioInputCost * multiplier),
    audioOutputCost: roundToMicroDollars(cost.audioOutputCost * multiplier),
    imageInputCost: roundToMicroDollars(cost.imageInputCost * multiplier),
    videoInputCost: roundToMicroDollars(cost.videoInputCost * multiplier),
    webSearchCost: roundToMicroDollars(cost.webSearchCost * multiplier),
    googleMapsCost: roundToMicroDollars(cost.googleMapsCost * multiplier),
    xSearchCost: roundToMicroDollars(cost.xSearchCost * multiplier),
    codeExecutionCost: roundToMicroDollars(cost.codeExecutionCost * multiplier),
    documentSearchCost: roundToMicroDollars(cost.documentSearchCost * multiplier),
    collectionsSearchCost: roundToMicroDollars(cost.collectionsSearchCost * multiplier),
    imageGenerationCost: roundToMicroDollars(cost.imageGenerationCost * multiplier),
    videoGenerationCost: roundToMicroDollars(cost.videoGenerationCost * multiplier),
    speechCost: roundToMicroDollars(cost.speechCost * multiplier),
    transcriptionCost: roundToMicroDollars(cost.transcriptionCost * multiplier),
    sessionCost: roundToMicroDollars(cost.sessionCost * multiplier),
    additionalCost: roundToMicroDollars(cost.additionalCost * multiplier),
    totalCost: roundToMicroDollars(cost.totalCost * multiplier),
    currency: "USD",
    isLongContext: cost.isLongContext,
  };
}

/** Mutates `target` in place by adding every component of `delta`. */
export function addCostInPlace(
  target: CostBreakdown,
  delta: CostBreakdown,
): void {
  target.isLongContext = target.isLongContext || delta.isLongContext;
  target.totalCost += delta.totalCost;
  for (let i = 0; i < COST_COMPONENT_FIELDS.length; i++) {
    const field = COST_COMPONENT_FIELDS[i];
    target[field] += delta[field];
  }
}

export function addCostBreakdowns(
  a: CostBreakdown,
  b: CostBreakdown,
): CostBreakdown {
  const out: CostBreakdown = { ...a };
  addCostInPlace(out, b);
  return out;
}
