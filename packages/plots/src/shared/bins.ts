/**
 * A histogram's bins: equal widths with round edges, from the first edge at or below the lowest
 * value to past the highest, and how many values each holds. Plain maths.
 */
import { isValue, type Values } from './values'

/** Bins of one width, side by side: the first's low edge, the width, and how many there are. */
export interface Bins {
  start: number
  width: number
  count: number
}

/** The most bins a histogram takes when it picks its own width. */
const MOST_BINS = 40

/** A number with the floating-point noise taken off (0.30000000000000004 becomes 0.3). */
function roundOff(value: number): number {
  return Number(value.toPrecision(12))
}

/** The step 1, 2 or 5 times a power of ten nearest `rough`, on a log scale. */
function niceStep(rough: number): number {
  const power = 10 ** Math.floor(Math.log10(rough))
  const steps = [1, 2, 5, 10].map((m) => m * power)
  const far = (step: number) => Math.abs(Math.log(step / rough))
  return roundOff(steps.reduce((best, step) => (far(step) < far(best) ? step : best)))
}

/** The next step 1, 2 or 5 times a power of ten after `step`, which is one. */
function nextNiceStep(step: number): number {
  const power = 10 ** Math.floor(Math.log10(step))
  const first = roundOff(step / power)
  return roundOff(first === 1 ? 2 * power : first === 2 ? 5 * power : 10 * power)
}

/** The value `share` of the way through `sorted`, between its neighbours. */
function quantile(sorted: number[], share: number): number {
  const at = (sorted.length - 1) * share
  const below = Math.floor(at)
  const above = Math.min(sorted.length - 1, below + 1)
  return sorted[below] + (sorted[above] - sorted[below]) * (at - below)
}

/**
 * A bin width for `sorted` values, at least two of them and not all the same, by the
 * Freedman–Diaconis rule (twice the interquartile range over the cube root of the count), or by
 * Sturges' rule (the range over one more than the count's log₂) when the middle half are all the
 * same. It is rounded to the nearest 1, 2 or 5 times a power of ten, to at least 1 for whole
 * numbers, and up again until there are MOST_BINS bins or fewer.
 */
function autoWidth(sorted: number[]): number {
  const n = sorted.length
  const range = sorted[n - 1] - sorted[0]
  const spread = quantile(sorted, 0.75) - quantile(sorted, 0.25)
  const rough = spread > 0 ? (2 * spread) / Math.cbrt(n) : range / (Math.ceil(Math.log2(n)) + 1)
  let width = niceStep(rough)
  if (sorted.every(Number.isInteger)) width = Math.max(1, width)
  while (range / width >= MOST_BINS) width = nextNiceStep(width)
  return width
}

/**
 * The bins for `values`: `width` apart, or a width picked for them (`autoWidth`), with an edge at
 * `anchor`, or at 0 when it is left out, so the edges are multiples of the width. They run from
 * the edge at or below the lowest value to past the highest. Values all the same take one bin, 1
 * wide for a whole number, otherwise a tenth of the value. Needs at least one value.
 */
export function makeBins(values: number[], width?: number, anchor = 0): Bins {
  const sorted = [...values].sort((a, b) => a - b)
  const low = sorted[0]
  const high = sorted[sorted.length - 1]
  const flat = Number.isInteger(low) ? 1 : niceStep(Math.abs(low) / 10 || 1)
  const binWidth = width ?? (low === high ? flat : autoWidth(sorted))
  const start = roundOff(anchor + Math.floor(roundOff((low - anchor) / binWidth)) * binWidth)
  const count = Math.floor(roundOff((high - start) / binWidth)) + 1
  return { start, width: binWidth, count }
}

/**
 * How many of `values` fall in each bin; a gap (null) counts in none. A bin holds the values from
 * its low edge up to, not including, its high edge.
 */
export function countBins(values: Values, bins: Bins): number[] {
  const counts: number[] = Array.from({ length: bins.count }, () => 0)
  for (const value of values) {
    if (!isValue(value)) continue
    const bin = Math.floor(roundOff((value - bins.start) / bins.width))
    if (bin >= 0 && bin < bins.count) counts[bin]++
  }
  return counts
}

/** The low and high edges of bin `i`. */
export function binEdges(bins: Bins, i: number): [number, number] {
  return [roundOff(bins.start + i * bins.width), roundOff(bins.start + (i + 1) * bins.width)]
}
