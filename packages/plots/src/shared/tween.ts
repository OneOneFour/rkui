/**
 * Steps between two sets of values of the same length, for animating a change of data: each step
 * is a mix of the two. A gap (a null, NaN or infinity) stays one.
 */
import { isValue, type Values } from './values'

/** The number `t` of the way from `from` to `to`: `from` at 0, `to` at 1. */
export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t
}

/**
 * The values `t` of the way from `from` to `to`, which have the same length: `from` at 0 and `to`
 * at 1. In between, a point that is a gap at either end is a gap: a new gap opens as the change
 * starts, and one that goes away fills as it ends. Neither value would fit the axes between,
 * which are moving from one's range to the other's.
 */
export function tween(from: Values, to: Values, t: number): (number | null)[] {
  if (t <= 0) return [...from]
  if (t >= 1) return [...to]
  return from.map((start, i) => {
    const end = to[i]
    return isValue(start) && isValue(end) ? lerp(start, end, t) : null
  })
}
