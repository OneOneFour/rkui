/**
 * The bars of a Plot's column layers and histograms: where each bar runs in values, side by side
 * or stacked, and its path in one drawing. Column layers group at each step, and histograms at
 * each bin, apart from one another. A histogram drawn as dots has its runs placed here too, and
 * its dots laid out in them by histogram-dots.ts.
 */
import { barSlot, columnSpans, type Span } from '../../shared/columns'
import { barPath } from '../../shared/paths'
import type { Values } from '../../shared/values'
import type { Layer } from './layer-items'

/** How far a bar's outer corners are rounded, in px. */
const BAR_RADIUS = 4
/**
 * The narrowest bar that casts a hard shadow, in px: under a thinner one, the shadow would fill
 * the gap to the next bar.
 */
const SHADOW_BAR = 12
/** The thinnest bar a Plot draws, in px: under it, its 2px outline would hide its colour. */
const THINNEST_BAR = 4

/**
 * How a layer's runs are drawn: a column layer's bars, a histogram's bars, which touch, or a
 * histogram's dots.
 */
export type ColumnForm = 'columns' | 'bars' | 'dots'

/**
 * A column layer or histogram: its index in the Plot, its place in each group and how many bars
 * share a group (one when stacked), its bars in values, its form, and where its runs are: the
 * first's middle and how far apart they are, in steps (a step each for columns, a bin each for a
 * histogram).
 */
export interface ColumnSeries {
  layer: number
  slot: number
  count: number
  spans: (Span | null)[]
  form: ColumnForm
  first: number
  apart: number
}

/** A bar as drawn: its step and its path. */
export interface Bar {
  step: number
  path: string
}

/** What a drawing's bars are placed by. */
export interface BarFrame {
  stacked: boolean
  /** The px across for a step's index. */
  x: (index: number) => number
  /** The px down for a value. */
  y: (value: number) => number
}

/** A layer's bars before they are grouped: its index, values, form and runs. */
interface Runs {
  i: number
  values: Values
  form: ColumnForm
  first: number
  apart: number
}

/**
 * The Plot's column layers and histograms, side by side or `stacked`: the column layers in one
 * group at each step, and the histograms in another at each bin.
 */
export function columnSeries(layers: Layer[], stacked: boolean): ColumnSeries[] {
  const runs = layers.flatMap((layer, i): Runs[] => {
    if (layer.kind === 'columns') {
      return [{ i, values: layer.values, form: 'columns', first: 0, apart: 1 }]
    }
    if (layer.kind !== 'histogram') return []
    const { counts = [], edge = 0, run = 1, dots } = layer
    return [{ i, values: counts, form: dots ? 'dots' : 'bars', first: edge + run / 2, apart: run }]
  })
  const groups = [
    runs.filter((r) => r.form === 'columns'),
    runs.filter((r) => r.form !== 'columns'),
  ]
  return groups.flatMap((group) => {
    const spans = columnSpans(
      group.map(({ values }) => values),
      stacked,
    )
    return group.map(({ i, form, first, apart }, slot) => ({
      layer: i,
      slot,
      count: stacked ? 1 : group.length,
      spans: spans[slot],
      form,
      first,
      apart,
    }))
  })
}

/**
 * Every layer's bars, by its index, of `layerCount`: each of `columns` placed, none for the rest,
 * or for a histogram of dots.
 */
export function layerBars(layerCount: number, columns: ColumnSeries[], frame: BarFrame): Bar[][] {
  const bars: Bar[][] = Array.from({ length: layerCount }, () => [])
  for (const series of columns) {
    if (series.form !== 'dots') bars[series.layer] = seriesBars(series, frame)
  }
  return bars
}

/**
 * Where `series`' bar at `step`, a step or bin, sits across: its left edge and width. A
 * histogram's group takes its whole bin, so its bars touch their neighbours'.
 */
export function slotAt(series: ColumnSeries, step: number, frame: BarFrame) {
  const { x, stacked } = frame
  const { first, apart, slot, count, form } = series
  const run = Math.abs(x(apart) - x(0))
  return barSlot(x(first + step * apart), run, stacked ? 0 : slot, count, form !== 'columns')
}

/** How wide `series`' bars are, in px. */
export function barWidth(series: ColumnSeries, frame: BarFrame): number {
  return slotAt(series, 0, frame).width
}

/** Whether every bar in a drawing is wide enough to cast its hard shadow; thinner ones cast none. */
export function barsCastShadows(columns: ColumnSeries[], frame: BarFrame): boolean {
  return columns.length > 0 && columns.every((series) => barWidth(series, frame) >= SHADOW_BAR)
}

/**
 * Stops the build with a clear message when a drawing's bars are thinner than THINNEST_BAR.
 * `drawing` names the drawing, such as 'narrow'.
 */
export function checkBarWidth(columns: ColumnSeries[], frame: BarFrame, drawing: string): void {
  for (const series of columns) {
    const width = barWidth(series, frame)
    if (width >= THINNEST_BAR) continue
    const fix = series.count > 1 ? 'Stack the column layers, or use fewer steps' : 'Use fewer steps'
    throw new Error(
      `Plot: its bars would be ${width.toFixed(1)}px wide on its ${drawing} drawing, too thin to show their colour inside their outline; a bar needs ${THINNEST_BAR}px at least. ${fix}.`,
    )
  }
}

/**
 * A column layer's bars: each from its end nearer 0 to its far one, which is rounded when it is
 * the outer bar of its stack (every bar is, side by side). A value of 0 has no bar.
 */
export function seriesBars(series: ColumnSeries, frame: BarFrame): Bar[] {
  const { y } = frame
  return series.spans.flatMap((span, step) => {
    if (!span || span.low === span.high) return []
    const { left, width } = slotAt(series, step, frame)
    const up = span.low >= 0
    const [from, to] = up ? [span.low, span.high] : [span.high, span.low]
    const radius = span.outer ? BAR_RADIUS : 0
    return [{ step, path: barPath(left, width, y(from), y(to), radius) }]
  })
}

/**
 * The right edge of the group of column bars at `step`, in px, where a label of another layer
 * there starts from, clear of the bars; the step's middle in a Plot with no column layers.
 */
export function groupEnd(step: number, columns: ColumnSeries[], frame: BarFrame): number {
  const series = columns.find(({ form }) => form === 'columns')
  if (!series) return frame.x(step)
  const last = slotAt({ ...series, slot: series.count - 1 }, step, frame)
  return last.left + last.width
}
