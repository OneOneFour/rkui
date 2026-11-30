/**
 * How a Plot's readout moves between its x steps: by key, and to the step under the pointer.
 * Plain maths; marks/Readout.vue does the rest.
 */
import { lerp } from '../../shared/tween'
import { isValue, type Values } from '../../shared/values'
import type { XAxis } from '../../shared/x-axis'

/** How many steps Page Up and Page Down move: a week on a day axis, a year on a month axis, otherwise 10. */
export function pageSteps(axis: XAxis): number {
  if (axis.kind === 'date' && axis.interval === 'day') return 7
  if (axis.kind === 'date' && axis.interval === 'month') return 12
  return 10
}

/** Where each key moves the readout from `step`, by the key's name, before it is kept on the axis. */
const KEYS: Record<string, (step: number, page: number) => number> = {
  ArrowLeft: (step) => step - 1,
  ArrowDown: (step) => step - 1,
  ArrowRight: (step) => step + 1,
  ArrowUp: (step) => step + 1,
  PageDown: (step, page) => step - page,
  PageUp: (step, page) => step + page,
  Home: () => 0,
  End: () => Infinity,
}

/** `step` kept within the axis, from 0 to `last`. */
function onAxis(step: number, last: number): number {
  return Math.max(0, Math.min(last, step))
}

/**
 * The step `key` moves the readout to from `step`, moving `page` steps for Page Up and Page Down,
 * from 0 to `last`; undefined for a key that doesn't move it.
 */
export function keyStep(key: string, step: number, page: number, last: number): number | undefined {
  const move = KEYS[key]
  return move && onAxis(move(step, page), last)
}

/** The step nearest `px` across a drawing whose `x` gives each step's px, from 0 to `last`. */
export function stepAt(px: number, x: (step: number) => number, last: number): number {
  if (last === 0) return 0
  return onAxis(Math.round((px - x(0)) / (x(1) - x(0))), last)
}

/**
 * A series' value at `at`, a step or a place between two: the value between its neighbours'; null
 * where either has none, or past its ends.
 */
export function valueAt(values: Values, at: number): number | null {
  const below = values[Math.floor(at)]
  const above = values[Math.ceil(at)]
  if (!isValue(below) || !isValue(above)) return null
  return lerp(below, above, at - Math.floor(at))
}
