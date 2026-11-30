/**
 * A series of values, one per step along the x axis, and small helpers for it. A null, NaN or
 * infinity is a step with no value, which leaves a gap in a line or band.
 */

/** One value per x step; null where there is no value. */
export type Values = readonly (number | null)[]

/** How far a range of one value is widened either way, as a share of that value, to give it ticks. */
export const FLAT_WIDEN = 0.1

/** Whether `value` is one to draw: a finite number, not a null, NaN or infinity (a gap). */
export function isValue(value: number | null | undefined): value is number {
  return value != null && Number.isFinite(value)
}

/** The index of the last value that isn't a gap, or -1 when there is none. */
export function lastDefined(values: Values): number {
  for (let i = values.length - 1; i >= 0; i--) if (isValue(values[i])) return i
  return -1
}

/**
 * The lowest and highest value of any number of series, `[low, high]`, skipping gaps; undefined
 * when there is no value. It gives plots that are compared the same domain:
 * `extent(...panels.map((panel) => panel.values))`.
 */
export function extent(...series: Values[]): [number, number] | undefined {
  let low = Infinity
  let high = -Infinity
  // A loop, not Math.min(...values): a long series would pass too many arguments.
  for (const values of series) {
    for (const value of values) {
      if (!isValue(value)) continue
      low = Math.min(low, value)
      high = Math.max(high, value)
    }
  }
  return low <= high ? [low, high] : undefined
}
