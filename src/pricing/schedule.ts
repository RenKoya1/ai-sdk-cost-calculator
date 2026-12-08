import type { ModelPricing, PricingSchedule } from "./types";

export interface PricingAtOptions {
  /**
   * UTC calendar dates (`YYYY-MM-DD`) on which no window applies, so the whole
   * day bills at the outside rate. DeepSeek bills Chinese public holidays
   * off-peak in full; the library ships no holiday calendar, so pass the
   * dates you need. Without them a weekday holiday bills at the peak rate,
   * which over- rather than under-estimates.
   */
  excludedDates?: string[];
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isInsideWindow(
  schedule: PricingSchedule,
  date: Date,
  options: PricingAtOptions | undefined,
): boolean {
  const day = date.toISOString().slice(0, 10);
  for (const excluded of options?.excludedDates ?? []) {
    if (!DATE_PATTERN.test(excluded)) {
      throw new RangeError(`excludedDates entries must be YYYY-MM-DD, got "${excluded}".`);
    }
    if (excluded === day) return false;
  }

  const weekday = date.getUTCDay();
  const hour =
    date.getUTCHours() +
    date.getUTCMinutes() / 60 +
    date.getUTCSeconds() / 3600 +
    date.getUTCMilliseconds() / 3_600_000;
  return schedule.windowsUtc.some(
    ({ days, hours: [start, end] }) => days.includes(weekday) && hour >= start && hour < end,
  );
}

/**
 * Resolve a pricing record with a time-of-use `schedule` to the flat rates
 * that apply at `date`. Inside a window the listed rates are returned; outside
 * every window each `*Per1MTokens` rate is multiplied by the schedule's
 * `outside.multiplier`. Per-request, per-image, per-second and per-minute fees
 * are unchanged. The result carries no `schedule`, so it can be passed straight
 * to `customPricing`. Records without a schedule are returned unchanged.
 */
export function applyPricingSchedule(
  pricing: ModelPricing,
  date: Date,
  options?: PricingAtOptions,
): ModelPricing {
  const { schedule, ...rates } = pricing;
  if (!schedule) return pricing;
  if (Number.isNaN(date.getTime())) {
    throw new RangeError("applyPricingSchedule requires a valid Date.");
  }
  if (isInsideWindow(schedule, date, options)) return rates;

  const resolved: ModelPricing = { ...rates };
  for (const key of Object.keys(resolved) as (keyof ModelPricing)[]) {
    const value = resolved[key];
    if (key.endsWith("Per1MTokens") && typeof value === "number") {
      (resolved as Record<string, unknown>)[key] = value * schedule.outside.multiplier;
    }
  }
  return resolved;
}
