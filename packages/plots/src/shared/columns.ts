/**
 * Columns: where each bar runs, in values, when several series of bars share a plot side by side or
 * stacked, and where each bar of a group sits across its step.
 */
import { isValue, type Values } from './values'

/** A bar's ends in values, `low` below `high`, and whether it is the outer one of its stack. */
export interface Span {
  low: number
  high: number
  /** The bar furthest from 0 on its side of it, whose far corners are rounded. */
  outer: boolean
}

/** The share of a step a group of bars takes; the rest is the gap between groups. */
const GROUP_SHARE = 0.7
/** The widest a bar is, in px. */
const WIDEST_BAR = 48

/**
 * Each series' bars, step by step: null where it has no value. Side by side, each bar runs from 0
 * to its value, up for a positive one and down for a negative one. Stacked, the series sit on one
 * another in order, positive values up from 0 and negative ones down from it, so each side of a
 * stack is the sum of its values.
 */
export function columnSpans(series: readonly Values[], stacked: boolean): (Span | null)[][] {
  const steps = Math.max(0, ...series.map((values) => values.length))
  const spans: (Span | null)[][] = series.map(() => [])
  for (let i = 0; i < steps; i++) {
    // The stack's top and bottom so far, and the series of the bars there.
    let up = 0
    let down = 0
    let top = -1
    let bottom = -1
    series.forEach((values, s) => {
      const value = values[i]
      if (!isValue(value)) {
        spans[s][i] = null
        return
      }
      const from = !stacked ? 0 : value >= 0 ? up : down
      const to = from + value
      spans[s][i] = { low: Math.min(from, to), high: Math.max(from, to), outer: !stacked }
      if (stacked && value > 0) {
        up = to
        top = s
      }
      if (stacked && value < 0) {
        down = to
        bottom = s
      }
    })
    for (const s of [top, bottom]) if (s >= 0) (spans[s][i] as Span).outer = true
  }
  return spans
}

/**
 * Where bar `k` of a group of `count` sits across a step `step` px wide, centred at `centre`: its
 * left edge and width. The group takes 70% of the step, and the bars in it touch, so their ink
 * outlines meet; each bar is at most 48px wide. Stacked bars are a group of one. A histogram's
 * group is `whole`: it takes the whole step, at any width, so its bars touch their neighbours'.
 */
export function barSlot(
  centre: number,
  step: number,
  k: number,
  count: number,
  whole = false,
): { left: number; width: number } {
  const width = whole ? step / count : Math.min(WIDEST_BAR, (step * GROUP_SHARE) / count)
  return { left: centre - (width * count) / 2 + k * width, width }
}
