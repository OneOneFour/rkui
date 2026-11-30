/**
 * SVG paths for lines and bands, from values along the x axis. A null, NaN or infinity leaves a
 * gap. d3-shape draws the paths; the only other use of it in the package is a Plot's streamgraph
 * (components/plot/area-spans.ts).
 */
import { area, curveLinear, curveMonotoneX, line } from 'd3-shape'
import { round } from './round'
import { isValue, type Values } from './values'

/** How a path joins its points: 'linear' (straight segments) or 'smooth' (never overshoots). */
export type Curve = 'linear' | 'smooth'

/** d3-shape's curve for each choice. Monotone in x, so a smooth line never passes a point's value. */
const CURVES = { linear: curveLinear, smooth: curveMonotoneX }

/**
 * A path through `values[i]` at (`x(i)`, `y(values[i])`), with a gap at each null, NaN or
 * infinity. A value with a gap on both sides is drawn as a line of no length, so that a stroke
 * with round caps (`stroke-linecap: round`) shows it as a dot.
 */
export function linePath(
  values: Values,
  x: (index: number) => number,
  y: (value: number) => number,
  curve: Curve = 'linear',
): string {
  const path = line<number | null>()
    .digits(1)
    .curve(CURVES[curve])
    .defined(isValue)
    .x((_, i) => x(i))
    .y((value) => y(value as number))
  // d3 writes a lone point as `Mx,yZ`, which no stroke shows; `Mx,yLx,y` keeps its caps.
  return (path(values as (number | null)[]) ?? '').replaceAll(/M([^MZ]+)Z/g, 'M$1L$1')
}

/** A band between `low[i]` and `high[i]` at `x(i)`, with a gap where either has one. */
export function bandPath(
  low: Values,
  high: Values,
  x: (index: number) => number,
  y: (value: number) => number,
  curve: Curve = 'linear',
): string {
  const indexes = Array.from({ length: Math.min(low.length, high.length) }, (_, i) => i)
  const path = area<number>()
    .digits(1)
    .curve(CURVES[curve])
    .defined((i) => isValue(low[i]) && isValue(high[i]))
    .x((i) => x(i))
    .y0((i) => y(low[i] as number))
    .y1((i) => y(high[i] as number))
  return path(indexes) ?? ''
}

/**
 * A bar `left` to `left + width` px across, from `from` to `to` px down, with its two corners at
 * `to` rounded by `radius` px, or less in a bar too short or narrow for that. `to` may be above
 * `from` (a bar up from 0) or below it (a bar down from 0).
 */
export function barPath(left: number, width: number, from: number, to: number, radius = 0): string {
  const right = left + width
  const r = Math.min(radius, width / 2, Math.abs(to - from))
  // Where the rounding starts on each side: back towards `from` from `to`.
  const turn = to < from ? to + r : to - r
  return [
    `M${round(left)},${round(from)}`,
    `V${round(turn)}`,
    `Q${round(left)},${round(to)} ${round(left + r)},${round(to)}`,
    `H${round(right - r)}`,
    `Q${round(right)},${round(to)} ${round(right)},${round(turn)}`,
    `V${round(from)}Z`,
  ].join('')
}
