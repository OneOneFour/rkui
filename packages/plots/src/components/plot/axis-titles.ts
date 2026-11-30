/**
 * A Plot's axis titles (`x-label` and `y-label`) in one drawing: the x axis's centred under its
 * tick labels, and the y axis's along the top left, above the top tick, so it reads without
 * turning. Each takes a row of its own, which the plot area gives up, and is cut short to fit,
 * measured at the regular weight it is drawn in.
 */
import { fitLabel } from '../../shared/labels'
import type { Box } from './plot-layout'

/** The height of the row each axis title takes, in px. */
export const TITLE_ROW = 18
/** How far below the plot area the x title's baseline sits: a row under the x tick labels'. */
const X_TITLE_DROP = 36

/** An axis title, placed: the x title's baseline is at `y`, the y title's middle. */
export interface AxisTitle {
  text: string
  x: number
  y: number
}

/** A drawing's axis titles; either is left out when the Plot has none. */
export interface AxisTitles {
  x?: AxisTitle
  y?: AxisTitle
}

/**
 * The titles `x` and `y` placed round `plot`: the y title from `left`, the left edge of the y tick
 * labels' room, to `right`.
 */
export function placeAxisTitles(
  x: string | undefined,
  y: string | undefined,
  plot: Box,
  { left, right }: { left: number; right: number },
): AxisTitles {
  return {
    x: x
      ? {
          text: fitLabel(x, plot.right - plot.left, 'regular'),
          x: (plot.left + plot.right) / 2,
          y: plot.bottom + X_TITLE_DROP,
        }
      : undefined,
    y: y
      ? { text: fitLabel(y, right - left, 'regular'), x: left, y: plot.top - TITLE_ROW }
      : undefined,
  }
}
