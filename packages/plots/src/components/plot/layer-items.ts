/**
 * A Plot's layers, as the Plot reads them from its slot (layer-slot.ts), and the check that each
 * has the data it needs.
 */
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { checkPattern, type Pattern } from '@oneonefour/rkui/shared/patterns.ts'
import type { Curve } from '../../shared/paths'
import type { Extent } from '../../shared/scale'
import { isValue, type Values } from '../../shared/values'

/** A `PlotLine`: one series as a line. */
export interface LineLayer {
  kind: 'line'
  values: Values
  label?: string
  hue?: HueOrHex
  curve?: Curve
  dot?: boolean
}

/** A `PlotBand`: a quiet range behind the data. */
export interface BandLayer {
  kind: 'band'
  low: Values
  high: Values
  label?: string
}

/** A `PlotFan`: nested ranges, outer first, each a pair of series `[low, high]`, and a median. */
export interface FanLayer {
  kind: 'fan'
  bands: (readonly [Values, Values])[]
  median?: Values
  label?: string
  hue?: HueOrHex
}

/** A `PlotWhisker`: a range at each step where `low` and `high` both have a value. */
export interface WhiskerLayer {
  kind: 'whisker'
  low: Values
  high: Values
  mid?: Values
  label?: string
  hue?: HueOrHex
}

/** A `PlotMarker`: a rule across the plot at `x`, as a step (x-values.ts). */
export interface MarkerLayer {
  kind: 'marker'
  x: number
  label?: string
}

/** A `PlotColumns`: a bar at each step, from 0 to its value, flat or `raised` on the hard shadow. */
export interface ColumnsLayer {
  kind: 'columns'
  values: Values
  label?: string
  hue?: HueOrHex
  pattern?: Pattern
  raised?: boolean
}

/** A `PlotArea`: a filled area at each step, from 0 to its value, or stacked on the ones before. */
export interface AreaLayer {
  kind: 'area'
  values: Values
  label?: string
  hue?: HueOrHex
  curve?: Curve
  pattern?: Pattern
}

/**
 * A `PlotPoints`: a dot at each (`x[i]`, `y[i]`), off the step grid, `size` px in radius. Its `x`
 * values are the page's numbers turned into steps (x-values.ts).
 */
export interface PointsLayer {
  kind: 'points'
  x: Values
  y: Values
  size?: number | Values
  label?: string
  hue?: HueOrHex
}

/**
 * A `PlotHistogram`: values counted into the Plot's bins, as bars or a stack of dots. `counts` is
 * how many each bin holds, `edge` where the first bin starts and `run` how wide each is, both in
 * steps, set once the Plot has read every histogram (histogram-bins.ts).
 */
export interface HistogramLayer {
  kind: 'histogram'
  values: Values
  label?: string
  hue?: HueOrHex
  pattern?: Pattern
  dots?: boolean
  raised?: boolean
  binWidth?: number
  binStart?: number
  counts?: number[]
  edge?: number
  run?: number
}

export type Layer =
  | LineLayer
  | BandLayer
  | FanLayer
  | WhiskerLayer
  | MarkerLayer
  | ColumnsLayer
  | AreaLayer
  | PointsLayer
  | HistogramLayer

/**
 * A `PlotReadout`: the page's words for each x step, read out one step at a time. It has no data
 * of its own to draw, so it isn't one of the layers the Plot draws.
 */
export interface ReadoutLayer {
  kind: 'readout'
  label: string
  /** The page's words; a Plot with PlotHistograms writes its own when they are left out. */
  lines: string[]
  start?: number
  /**
   * Where its first stop is, in steps, and how far apart its stops are: each step, or each bin's
   * middle in a Plot with PlotHistograms; step 0 and 1 apart when left out.
   */
  stops?: { first: number; apart: number }
}

/**
 * A `PlotNote`: a card over the plot at `x`, as a step (x-values.ts), and value `y`. It draws no data, so it isn't one
 * of the layers.
 */
export interface NoteItem {
  kind: 'note'
  x: number
  y: number
  /** The note's slot as HTML, when Astro rendered it (in MDX or .astro). */
  html?: string
  /** The note's slot, in a .vue file: the function that renders it. */
  content?: () => unknown
  /** How many layers come before it in the slot: it comes in as the last of them finishes. */
  after: number
}

/** Anything a Plot reads from its slot. */
export type PlotItem = Layer | ReadoutLayer | NoteItem

/** Whether something read from a Plot's slot is a layer it draws: not a PlotReadout or PlotNote. */
export function isLayer(item: PlotItem): item is Layer {
  return item.kind !== 'readout' && item.kind !== 'note'
}

/** The layer components, by kind, for error messages. */
export const LAYER_NAMES = {
  line: 'PlotLine',
  band: 'PlotBand',
  fan: 'PlotFan',
  whisker: 'PlotWhisker',
  marker: 'PlotMarker',
  columns: 'PlotColumns',
  area: 'PlotArea',
  points: 'PlotPoints',
  histogram: 'PlotHistogram',
}

/**
 * One of a PlotPoints' axes, `x` or `y`, with a null for each point that is missing its other
 * value, as it draws no dot.
 */
export function pointValues(layer: PointsLayer, axis: 'x' | 'y'): Values {
  const other = axis === 'x' ? layer.y : layer.x
  return layer[axis].map((value, i) => (isValue(other[i]) ? value : null))
}

/** The radius of a PlotLine's end dot, and of a PlotPoints' dot in the key, in px. */
export const DOT_RADIUS = 4.5

/** The radius of a dot whose PlotPoints leaves `size` out, in px. */
const POINT_SIZE = 4

/** The radius of the dot of a PlotPoints' point `i`, in px. */
export function pointRadius(layer: PointsLayer, i: number): number {
  const size = Array.isArray(layer.size) ? layer.size[i] : layer.size
  return isValue(size) ? size : POINT_SIZE
}

/** The radius of the largest dot the layers draw, in px; 0 with no PlotPoints. */
export function largestDot(layers: Layer[]): number {
  let largest = 0
  for (const layer of layers) {
    if (layer.kind !== 'points') continue
    pointValues(layer, 'x').forEach((x, i) => {
      if (isValue(x)) largest = Math.max(largest, pointRadius(layer, i))
    })
  }
  return largest
}

/**
 * Every series a layer draws, for the value range and the x axis's length; for a PlotPoints, which
 * has no steps, the y values of its dots, and for a PlotHistogram its counts.
 */
export function layerSeries(layer: Layer): Values[] {
  if (layer.kind === 'line' || layer.kind === 'columns' || layer.kind === 'area') {
    return [layer.values]
  }
  if (layer.kind === 'points') return [pointValues(layer, 'y')]
  if (layer.kind === 'histogram') return [layer.counts ?? []]
  if (layer.kind === 'band') return [layer.low, layer.high]
  if (layer.kind === 'whisker') return [layer.low, layer.high, layer.mid ?? []]
  if (layer.kind === 'fan') return [...layer.bands.flat(), layer.median ?? []]
  return []
}

/** Whether a layer has x values of its own, rather than a value per step: PlotPoints and PlotHistogram. */
export function hasXValues(layer: Layer): layer is PointsLayer | HistogramLayer {
  return layer.kind === 'points' || layer.kind === 'histogram'
}

/**
 * How many x steps the layers have: as many as the longest series has values, of the layers with
 * a value per step.
 */
export function stepCount(layers: Layer[]): number {
  const series = layers.filter((layer) => !hasXValues(layer)).flatMap(layerSeries)
  return Math.max(0, ...series.map((values) => values.length))
}

/** The index of the x axis's last step: the longest series' last, and at least 1. */
export function lastStep(layers: Layer[]): number {
  return Math.max(1, stepCount(layers)) - 1
}

/** The edges of a PlotHistogram's bins, in steps, lowest first. */
export function binRange(layer: HistogramLayer): Extent {
  const far = (layer.edge ?? 0) + (layer.counts?.length ?? 0) * (layer.run ?? 1)
  return [Math.min(layer.edge ?? 0, far), Math.max(layer.edge ?? 0, far)]
}

/**
 * How far the layers' data runs along the x axis, in steps: from step 0 to the last, the bins'
 * edges, and the lowest and highest point, all together; from 0 to the last step with none of
 * them.
 */
export function dataExtent(layers: Layer[]): Extent {
  const ends: number[] = stepCount(layers) ? [0, lastStep(layers)] : []
  for (const layer of layers) {
    if (layer.kind === 'histogram') ends.push(...binRange(layer))
    if (layer.kind === 'points') ends.push(...pointValues(layer, 'x').filter(isValue))
  }
  if (!ends.length) return [0, lastStep(layers)]
  return [ends.reduce((a, b) => Math.min(a, b)), ends.reduce((a, b) => Math.max(a, b))]
}

/** Whether `values` is a series: an array of numbers and nulls. */
function isSeries(values: unknown): boolean {
  return (
    Array.isArray(values) && values.every((value) => value === null || typeof value === 'number')
  )
}

/**
 * Stops with a clear message when a layer lacks the data it needs, or its data isn't numbers (a
 * series is one number, or null, per x step), or its pattern isn't one.
 */
export function checkLayers(layers: Layer[]): void {
  layers.forEach(checkLayer)
}

/** Stops with a clear message when one layer lacks the data it needs. */
function checkLayer(layer: Layer): void {
  const name = LAYER_NAMES[layer.kind]
  if (!name) throw new Error(`Plot couldn't read a layer of kind "${layer.kind}".`)
  const series = (prop: string, values: unknown) => {
    if (!isSeries(values)) {
      throw new Error(`${name} needs \`${prop}\`: one number, or null, per x step.`)
    }
  }
  if (layer.kind === 'line' || layer.kind === 'columns' || layer.kind === 'area') {
    series('values', layer.values)
  }
  if (layer.kind === 'columns' || layer.kind === 'area' || layer.kind === 'histogram') {
    checkPattern(layer.pattern, layer.label ? `${name} "${layer.label}"` : name)
  }
  if (layer.kind === 'histogram') checkHistogram(layer)
  if (layer.kind === 'points') checkPoints(layer)
  if (layer.kind === 'band' || layer.kind === 'whisker') {
    series('low', layer.low)
    series('high', layer.high)
  }
  if (layer.kind === 'whisker' && layer.mid !== undefined) series('mid', layer.mid)
  if (layer.kind === 'fan') {
    const pairs = Array.isArray(layer.bands) ? layer.bands : []
    if (pairs.length === 0 || !pairs.every((pair) => pair.length === 2 && pair.every(isSeries))) {
      throw new Error('PlotFan needs `bands`: pairs of series, [low, high], outer first.')
    }
    if (layer.median !== undefined) series('median', layer.median)
  }
  if (layer.kind === 'marker' && !Number.isFinite(layer.x)) {
    throw new Error(
      'PlotMarker needs `x` as a number, a place on the x axis: :x="180" (x={180} in Astro).',
    )
  }
}

/**
 * Stops with a clear message when a PlotHistogram's `values` aren't numbers and nulls, its
 * `bin-width` isn't a number above 0 or its `bin-start` a number, or it has dots and a pattern.
 */
function checkHistogram(layer: HistogramLayer): void {
  const name = layer.label ? `PlotHistogram "${layer.label}"` : 'PlotHistogram'
  if (!isSeries(layer.values)) {
    throw new Error(`${name} needs \`values\`: the values to count, each a number, or null.`)
  }
  const { binWidth, binStart } = layer
  if (binWidth !== undefined && !(Number.isFinite(binWidth) && binWidth > 0)) {
    throw new Error(
      `${name}'s \`bin-width\` is how wide each bin is, a number above 0 (bin-width={5} in Astro); not ${JSON.stringify(binWidth)}.`,
    )
  }
  if (binStart !== undefined && !Number.isFinite(binStart)) {
    throw new Error(
      `${name}'s \`bin-start\` is an edge between bins, a number (bin-start={2.5} in Astro); not ${JSON.stringify(binStart)}.`,
    )
  }
  if (layer.dots && layer.pattern) {
    throw new Error(`${name}: a pattern is for bars; its dots are too small to carry one.`)
  }
}

/**
 * Stops with a clear message when a PlotPoints' `x`, `y` and `size` aren't numbers, one per point,
 * or a size is below 0.
 */
function checkPoints(layer: PointsLayer): void {
  const { x, y, size } = layer
  if (!isSeries(x) || !isSeries(y) || x.length !== y.length) {
    throw new Error(
      'PlotPoints needs `x` and `y`: one number, or null, per point, as many of each.',
    )
  }
  const sizes = Array.isArray(size) ? size : [size ?? 0]
  if (!isSeries(sizes) || (Array.isArray(size) && size.length !== x.length)) {
    throw new Error(
      'PlotPoints takes `size` as a radius in px: one number for every point, or one per point.',
    )
  }
  const negative = sizes.find((value) => value !== null && value < 0)
  if (negative !== undefined) {
    throw new Error(`PlotPoints' \`size\` is a radius in px, 0 or more; not ${negative}.`)
  }
}

/**
 * Stops with a clear message when a Plot has more than one PlotReadout, or one without a label or
 * a string for every stop, or with a `start` that isn't a stop. Its stops are the bins in a Plot
 * with PlotHistograms, which writes its own words when it has no `lines`, and otherwise the x
 * steps; a Plot of only PlotPoints has neither.
 */
export function checkReadout(readouts: ReadoutLayer[], layers: Layer[]): void {
  if (readouts.length > 1) throw new Error('A Plot holds one PlotReadout at most.')
  const [{ label, lines, start }] = readouts
  const histogram = layers.find((layer) => layer.kind === 'histogram')
  const stops = histogram ? (histogram.counts?.length ?? 0) : stepCount(layers)
  if (stops === 0) {
    throw new Error(
      "PlotReadout reads out x steps, or a histogram's bins, so its Plot needs layers on x steps (PlotLine, PlotColumns and the rest) or a PlotHistogram, not only PlotPoints.",
    )
  }
  if (!label) throw new Error("PlotReadout needs a `label`: the slider's accessible name.")
  const strings = Array.isArray(lines) && lines.every((line) => typeof line === 'string')
  if (histogram && lines === undefined) return
  if (!strings || lines.length !== stops) {
    const what = histogram ? 'bin' : 'x step'
    throw new Error(
      `PlotReadout needs \`lines\`: one string per ${what}, the page's words for it; ${stops} here.`,
    )
  }
  if (start !== undefined && !(Number.isInteger(start) && start >= 0 && start < stops)) {
    const what = histogram ? 'bin' : 'step on the x axis'
    throw new Error(
      `PlotReadout's \`start\` is a ${what}, from 0 to ${stops - 1}, the last; not ${start}.`,
    )
  }
}
