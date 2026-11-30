/**
 * Colouring cells by value: the steps a scale shows between the edges a page gives, the step a
 * value falls in, and the text a cell's value is read out as.
 */
import { numberWriter, type NumberText } from './scale'
import { DIVERGING, SEQUENTIAL, type Step } from './steps'
import { isValue } from './values'

/** A cell plot's colour scale: sequential for magnitudes, diverging for anomalies. */
export type ScaleName = 'sequential' | 'diverging'

/**
 * `count` positions spread evenly from 1 to `top`, both ends included, rounded: 5 of 9 are
 * 1, 3, 5, 7 and 9. One position is the middle.
 */
function spread(count: number, top: number): number[] {
  if (count === 1) return [Math.round((1 + top) / 2)]
  return Array.from({ length: count }, (_, i) => Math.round(1 + (i * (top - 1)) / (count - 1)))
}

/**
 * The steps of `scale` for the bins between `edges`, lowest first: one more step than there are
 * edges. They are spread evenly over the scale, so they stay as far apart as they can.
 * - Sequential: up to 9 bins, from seq-1 to seq-9; 5 bins are the odd steps.
 * - Diverging: the bins below `center` are cold and the bins above it warm, up to 5 on each side,
 *   each side's steps spread from its first to its fifth on its own. The bin the centre falls
 *   inside is `mid`. When the centre is an edge there is no `mid`, and a value exactly on the
 *   centre takes warm-1, as a value on an edge takes the step above it. With edges -1.5, -1, -0.5,
 *   0.5, 1 and 1.5 around 0, the 7 bins are cold-5, cold-3, cold-1, mid, warm-1, warm-3 and warm-5.
 * Edges that aren't numbers from lowest to highest, or more than the scale can show, stop the
 * build with a clear message.
 */
export function binSteps(scale: ScaleName, edges: readonly number[], center = 0): Step[] {
  if (edges.some((edge, i) => !Number.isFinite(edge) || (i > 0 && edge <= edges[i - 1]))) {
    throw new Error(`The edges must be numbers from lowest to highest; they were ${edges}.`)
  }
  const count = edges.length + 1
  if (scale === 'sequential') {
    if (count > SEQUENTIAL.length) {
      throw new Error(`A sequential scale takes up to 8 edges; it was given ${count - 1}.`)
    }
    return spread(count, 9).map((k) => SEQUENTIAL[k - 1])
  }
  if (!Number.isFinite(center)) throw new Error(`The centre must be a number; it was ${center}.`)
  // A bin is cold when its top edge is at or below the centre, and warm when its bottom edge is
  // at or above it. A centre on an edge counts it on both sides, so no bin is left for mid.
  const cold = edges.filter((edge) => edge <= center).length
  const warm = edges.filter((edge) => edge >= center).length
  if (cold > 5 || warm > 5) {
    throw new Error(
      `A diverging scale takes up to 5 bins on each side of its centre, ${center}; ` +
        `these edges give ${cold} below it and ${warm} above.`,
    )
  }
  // DIVERGING runs cold-5 to cold-1, mid, then warm-1 to warm-5: mid is at 5, cold-k at 5 - k
  // and warm-k at 5 + k.
  const mid = cold + warm < count ? [DIVERGING[5]] : []
  return [
    ...spread(cold, 5)
      .map((k) => DIVERGING[5 - k])
      .reverse(),
    ...mid,
    ...spread(warm, 5).map((k) => DIVERGING[5 + k]),
  ]
}

/**
 * The step for `value` with these bin `steps` and the `edges` between them (one fewer than the
 * steps, lowest first): the first step below the first edge, the last at or above the last one.
 * A value on an edge takes the step above it. A null, NaN or infinity takes 'none'.
 */
export function stepFor(
  value: number | null | undefined,
  edges: readonly number[],
  steps: readonly Step[],
): Step {
  if (!isValue(value)) return 'none'
  return steps[edges.filter((edge) => value >= edge).length]
}

/** How a cell's value is written: as numbers are, with an optional unit. */
export interface ValueText extends NumberText {
  /** A unit, such as '°C' or '%', written after the value; none when left out. */
  unit?: string
}

/**
 * A function that writes a cell's value as text, with true minus signs and the unit after it,
 * after a no-break space, or `noValue` when it has none. Made once for all of a plot's cells.
 */
export function valueWriter(
  { unit, ...text }: ValueText,
  noValue: string,
): (value: number | null | undefined) => string {
  const writeNumber = numberWriter(text)
  return (value) => {
    if (!isValue(value)) return noValue
    const number = writeNumber(value)
    return unit ? `${number} ${unit}` : number
  }
}

/** How many columns at each end of a row open their tooltip inwards. */
const EDGE_COLUMNS = 3

/**
 * Which way a cell's tooltip opens, for `column` (from 0) of `columns`: 'start' or 'end' near the
 * ends of a row, so that it opens inwards and stays over the plot, or centred (undefined).
 */
export function tipSide(column: number, columns: number): 'start' | 'end' | undefined {
  const near = Math.min(EDGE_COLUMNS, columns / 2)
  if (column < near) return 'start'
  if (columns - 1 - column < near) return 'end'
  return undefined
}

/** One cell of a CellGrid. */
export interface GridCell {
  /** Its value, which picks its step; null for no value. */
  value: number | null
  /** Short text printed in the cell, such as a day of the month. */
  label?: string
  /** The cell's name, such as its date, shown with its value when it is hovered. */
  title?: string
}
