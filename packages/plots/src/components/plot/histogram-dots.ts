/**
 * Where a histogram's dots go in one drawing: one dot per value, stacked in its bin's run
 * (column-bars.ts) in rows, from the bottom. A row of n dots holds n values, so it is n values of
 * the y axis tall, and n is as many dots as fit across the bin at that height: the dots stay round
 * and the stack's top is at its count, give or take a part-full top row. Stacked layers fill one
 * stack, each going on from where the one under it stopped. Each dot also has how far it drops in
 * the entrance and when, as a share of the pour (plot-motion.css): the bottom rows first.
 */
import { round } from '../../shared/round'
import { barWidth, slotAt, type BarFrame, type ColumnSeries } from './column-bars'

/** The least a dot may be across, in px, to stay legible with its outline. */
const LEAST_DOT = 6
/** The most a dot is across, in px, when few values leave a lot of room. */
const MOST_DOT = 18
/** The width of a dot's ink outline, as a point's (plot.css): half of it lies outside the dot. */
const OUTLINE = 1.5
/** The share of a bin's width its dots take, so a gap shows between neighbouring stacks. */
const DOT_SHARE = 0.8
/** The most a dot starts later than its row does, in rows, so a row doesn't land as one. */
const JITTER = 0.7

/** A dot: its centre, in px, how far it drops to it, in px, and when, from 0 to 1. */
export interface Dot {
  cx: number
  cy: number
  drop: number
  at: number
}

/** A drawing's histogram dots: their radius, the top of the room they drop through, and each layer's. */
export interface DotLayout {
  r: number
  /** How far down the drawing the dots first show as they drop, in px. */
  top: number
  /** Each layer's dots, by its index; none for the other layers. */
  dots: Dot[][]
}

/** How the dots are laid out in a drawing: so many across a row, a row's height, and a dot's size. */
interface Grid {
  across: number
  pitch: number
  diameter: number
}

/**
 * The grid for runs `run` px wide on `frame`'s y axis: n dots across a row n values tall, each
 * dot as wide as fits both across and up, in DOT_SHARE of the run. n is whichever of the two whole numbers round
 * √(width ÷ a value's height) gives the larger dots.
 */
function gridOf(frame: BarFrame, run: number): Grid {
  const width = run * DOT_SHARE
  const perValue = frame.y(0) - frame.y(1)
  const fewer = Math.max(1, Math.floor(Math.sqrt(width / perValue)))
  const grids = [fewer, fewer + 1].map((across) => ({
    across,
    pitch: across * perValue,
    diameter: Math.min(across * perValue, width / across, MOST_DOT),
  }))
  return grids[1].diameter > grids[0].diameter ? grids[1] : grids[0]
}

/** A share from 0 to 1 that seems random but is the same on the server and in the browser. */
function scatter(a: number, b: number): number {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453
  return s - Math.floor(s)
}

/**
 * The dots of every histogram of dots among `columns`, in one drawing whose plot area's top is
 * `plotTop`; none in a Plot with no dots. Stops the build with a clear message when a dot would be
 * smaller than LEAST_DOT. `drawing` names the drawing, such as 'narrow'.
 */
export function layoutDots(
  layerCount: number,
  columns: ColumnSeries[],
  frame: BarFrame,
  plotTop: number,
  drawing: string,
): DotLayout | undefined {
  const dotted = columns.filter((series) => series.form === 'dots')
  if (!dotted.length) return undefined
  const { across, pitch, diameter } = gridOf(frame, barWidth(dotted[0], frame))
  if (diameter < LEAST_DOT) {
    throw new Error(
      `Plot: its PlotHistogram's dots would be ${Math.floor(diameter * 10) / 10}px across on its ${drawing} drawing, too small to read; a dot needs ${LEAST_DOT}px at least. Wider bins don't help, as a wider bin holds more values: leave out \`dots\` to draw bars, or count fewer values.`,
    )
  }
  const top = plotTop - pitch
  // How many rows the tallest stack has: the pour runs from the bottom row to its top.
  const highest = Math.max(
    0,
    ...dotted.flatMap((series) => series.spans.map((span) => Math.round(span?.high ?? 0))),
  )
  const rows = Math.max(1, Math.ceil(highest / across))
  const dots: Dot[][] = Array.from({ length: layerCount }, () => [])
  for (const series of dotted) {
    dots[series.layer] = series.spans.flatMap((span, step) => {
      if (!span) return []
      const { left, width: run } = slotAt(series, step, frame)
      const middle = left + run / 2
      const placed: Dot[] = []
      for (let g = Math.round(span.low); g < Math.round(span.high); g++) {
        const row = Math.floor(g / across)
        const cx = middle + ((g % across) - (across - 1) / 2) * diameter
        const cy = frame.y(0) - (row + 0.5) * pitch
        const at = Math.min(1, (row + JITTER * scatter(step, g)) / rows)
        placed.push({
          cx: round(cx),
          cy: round(cy),
          drop: round(cy - top + diameter),
          at: Math.round(at * 100) / 100,
        })
      }
      return placed
    })
  }
  return { r: round(diameter / 2 - OUTLINE / 2), top, dots }
}
