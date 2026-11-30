/**
 * Where everything in one drawing of a Plot goes, at one size: the plot area, the scales, the ticks
 * on both axes and their titles, the bars of its column layers, the edges of its areas, and the
 * layers' labels, at their ends or in a key above the plot. Plain maths, from every layer at once.
 */
import {
  END_LABEL_ROOM,
  fitLabel,
  keyLayout,
  KEY_ROW,
  labelWidth,
  NARROW_PLOT,
  placeEndLabels,
  type KeyItem,
  type PlacedLabel,
} from '../../shared/labels'
import { linearScale, niceTicks, tickLabels, type Extent, type TickText } from '../../shared/scale'
import { isValue, type Values } from '../../shared/values'
import {
  checkNameCount,
  stepOf,
  valueOf,
  valueTicks,
  xTicks,
  type NumberAxis,
  type XAxis,
} from '../../shared/x-axis'
import { areaSpans, type AreaSpan, type Stacking } from './area-spans'
import { placeAxisTitles, TITLE_ROW, type AxisTitles } from './axis-titles'
import {
  barsCastShadows,
  checkBarWidth,
  columnSeries,
  groupEnd,
  layerBars,
  type Bar,
} from './column-bars'
import { layoutDots, type DotLayout } from './histogram-dots'
import {
  binRange,
  dataExtent,
  hasXValues,
  largestDot,
  lastStep,
  layerSeries,
  pointRadius,
  pointValues,
  stepCount,
  type Layer,
} from './layer-items'
import { labelledColumns, labelledLayers, labelledSeries, type LabelledLayer } from './layer-labels'

/**
 * The sizes a Plot is drawn at, each shown at the column widths in plot.css: under 560px, to
 * 900px, and wider. The narrow one is 330px wide so that a phone's column shows it at about its
 * own size.
 */
export const SIZES = [
  { name: 'narrow', width: 330, height: 226 },
  { name: 'medium', width: 720, height: 340 },
  { name: 'wide', width: 960, height: 340 },
]

/** The narrowest column plot.css shows the wide drawing in; under it, the medium one. */
const WIDE_COLUMN = 900

/**
 * The size a Plot draws at once it has measured its column in the browser: as wide as the column,
 * but no narrower than the narrow drawing, and as tall as the drawing plot.css shows in that
 * column is there, shrunk to fit it, so nothing under the plot moves.
 */
export function measuredSize(column: number) {
  const [narrow, medium, wide] = SIZES
  const shown = column < NARROW_PLOT ? narrow : column < WIDE_COLUMN ? medium : wide
  const width = Math.max(narrow.width, Math.floor(column))
  return { name: 'measured', width, height: shown.height * Math.min(1, width / shown.width) }
}

/** The room round the plot area, before the y tick labels, the end labels' gutter and the key. */
const MARGIN = { top: 20, right: 12, bottom: 28 }
/** The room between the y tick labels and the plot, and before them. */
export const TICK_GAP = 8
const TICK_EDGE = 4
/** The most of a drawing's width the end labels' gutter takes; longer labels are cut short. */
const MOST_GUTTER = 0.3
/** The most rows the key above a drawing has. */
export const KEY_MOST_ROWS = 3
/** How far a flat range is widened either way, as a share of its value. */
const FLAT_WIDEN = 0.1
/** The x axis's room before the first step and after the last, in steps, for whiskers and columns. */
const STEP_PAD = 0.5
/** The room a streamgraph's y axis keeps above and below the stream, in px. */
const STREAM_ROOM = 8
/** The room left of a plot with no y ticks, for half of the first x tick's label. */
const NO_TICKS_LEFT = 20

/** The plot area's edges, in px from the drawing's top left. */
export interface Box {
  top: number
  right: number
  bottom: number
  left: number
}

/** A tick on an axis: how far along it, in px, and its label. */
export interface Tick {
  at: number
  text: string
  /** How far it has faded in or out while the data changes (plot-frame.ts); fully in when left out. */
  opacity?: number
}

/** An end label, with the index of the layer it names. */
export interface LayerLabel extends PlacedLabel {
  layer: number
}

/**
 * How a Plot names its layers: 'labels' at their ends (in the key above a narrow plot, and for
 * column layers); 'key', every one in the key at every size; 'none', neither.
 */
export type Legend = 'labels' | 'key' | 'none'

/** A label in the key, with the index of the layer it names. */
export interface LayerKeyItem extends KeyItem {
  layer: number
}

/** One drawing of a Plot. */
export interface Drawing {
  name: string
  width: number
  height: number
  plot: Box
  /** The steps from the plot area's left to its right (x-values.ts). */
  xDomain: Extent
  /** The values from the plot area's bottom to its top. */
  yDomain: Extent
  /** The px across for a step, a whole one or between two. */
  x: (at: number) => number
  /** The px down for a value. */
  y: (value: number) => number
  xTicks: Tick[]
  yTicks: Tick[]
  /** The bars of each column layer and histogram, by the layer's index; none for the other layers. */
  bars: Bar[][]
  /** The dots of each histogram drawn as dots; none in a Plot without one. */
  dots?: DotLayout
  /** The edges of each area layer, in values, by the layer's index; none for the other layers. */
  areas: AreaSpan[]
  /** Whether the bars are wide enough to cast their hard shadows. */
  barShadows: boolean
  /** Whether the column and area layers stack, and the areas as a streamgraph. */
  stacked: Stacking
  /** The labels at the layers' ends; none on a narrow plot, for column layers, or with another legend. */
  labels: LayerLabel[]
  /**
   * The key above the plot: every label on a narrow plot or with the 'key' legend, otherwise the
   * column layers'; none with the 'none' legend.
   */
  key: LayerKeyItem[]
  /** The axes' titles. */
  titles: AxisTitles
}

/** A Plot's axes, as its props give them. */
export interface PlotAxes {
  x: XAxis
  /** The least range the y axis shows; it widens to the data and to round ticks. */
  yDomain?: Extent
  /** How the y tick labels are written: locale, format and unit. */
  yText: TickText
  /** Whether the column and area layers stack, and the areas as a streamgraph. */
  stacked?: Stacking
  /** The x axis's title, under its tick labels. */
  xLabel?: string
  /** The y axis's title, along the top left. */
  yLabel?: string
  /** How the layers are named; 'labels' when left out. */
  legend?: Legend
}

/**
 * The lowest and highest of `values`, widened to `least`; 0 to 1 with no values. A single value is
 * widened by a tenth of itself either way (by 1 for 0), so the axis has ticks round it.
 */
function valueRange(all: Values, least?: Extent): Extent {
  const values = all.filter(isValue)
  if (least) values.push(...least)
  if (!values.length) return [0, 1]
  // Not Math.min(...values): a long series would pass too many arguments.
  const low = values.reduce((a, b) => Math.min(a, b))
  const high = values.reduce((a, b) => Math.max(a, b))
  const flat = Math.abs(low) * FLAT_WIDEN || 1
  return low === high ? [low - flat, high + flat] : [low, high]
}

/**
 * `range` widened either way so that a dot of `radius` px at either end sits inside an axis `px`
 * long: by radius × range ÷ (px − 2 × radius), which is the radius at the widened range's scale.
 * Rounding the range out to ticks afterwards only adds room.
 */
function padRange([low, high]: Extent, radius: number, px: number): Extent {
  // At least half the axis, so that a dot as big as the axis can't divide by 0.
  const room = Math.max(px - 2 * radius, px / 2)
  const pad = (radius * (high - low)) / room
  return [low - pad, high + pad]
}

/**
 * The x axis of a drawing whose plot area is `plot`: its domain, in steps, its scale and its
 * ticks. With no PlotPoints or PlotHistograms it runs over the steps, with half a step's room at
 * either end for names, whiskers and columns, which sit at the steps, and has the axis's own
 * ticks. Otherwise it is a value axis (`valueXScale`).
 */
function xScale(layers: Layer[], axes: PlotAxes, plot: Box) {
  const range = [plot.left, plot.right] as const
  const width = plot.right - plot.left
  const pad = padded(layers, axes.x) ? STEP_PAD : 0
  if (axes.x.kind === 'number' && layers.some(hasXValues)) {
    return valueXScale(layers, axes.x, pad, plot, axes.yText.locale)
  }
  if (axes.x.kind === 'names') checkNameCount(axes.x, stepCount(layers))
  const last = lastStep(layers)
  const domain: Extent = [-pad, last + pad]
  const x = linearScale(domain, range)
  const ticks = xTicks(axes.x, last, width, axes.yText.locale)
  return { domain, x, ticks: ticks.map((tick) => ({ at: x(tick.index), text: tick.text })) }
}

/** Whether the steps have half a step's room at either end: for names, whiskers and columns. */
function padded(layers: Layer[], axis: XAxis): boolean {
  return (
    axis.kind === 'names' || layers.some((layer) => ['whisker', 'columns'].includes(layer.kind))
  )
}

/**
 * The x axis of a Plot of numbers with PlotPoints or PlotHistograms: it runs over every layer
 * together, its steps (with `pad` either side), its bins' edges and its points, with room for the
 * largest dot at either end, and its ticks are round numbers. With points, it is rounded out to
 * its first and last tick; otherwise it ends at the data, and its ticks are the ones inside.
 */
function valueXScale(layers: Layer[], axis: NumberAxis, pad: number, plot: Box, locale?: string) {
  const width = plot.right - plot.left
  const ends: number[] = []
  if (stepCount(layers)) ends.push(-pad, lastStep(layers) + pad)
  for (const layer of layers) if (layer.kind === 'histogram') ends.push(...binRange(layer))
  const points = layers.flatMap((layer) => (layer.kind === 'points' ? pointValues(layer, 'x') : []))
  if (points.length) ends.push(...padRange(valueRange(points), largestDot(layers), width))
  const [low, high] = valueRange(ends)
  // The ticks are numbers on the axis, which runs the other way for a negative `x-step`.
  const [from, to] = [valueOf(axis, low), valueOf(axis, high)].sort((a, b) => a - b)
  const all = valueTicks(from, to, width, locale)
  const near = (to - from) * 1e-9
  const ticks = points.length
    ? all
    : all.filter((tick) => tick.value >= from - near && tick.value <= to + near)
  const [first, last] = [all[0], all[all.length - 1]].map((tick) => stepOf(axis, tick.value))
  const domain: Extent = points.length
    ? [Math.min(first, last), Math.max(first, last)]
    : [low, high]
  const x = linearScale(domain, [plot.left, plot.right])
  return {
    domain,
    x,
    ticks: ticks.map((tick) => ({ at: x(stepOf(axis, tick.value)), text: tick.text })),
  }
}

/**
 * One drawing of the layers at `size`. The y axis runs over the layers' values (and `yDomain`),
 * with room for the largest dot at either end, rounded out to ticks, four on a short drawing and
 * five otherwise; with columns or areas, it takes in 0 and the ends of every stack. A
 * streamgraph's values have no scale to read, so its y axis has no ticks: it runs over the stream,
 * with STREAM_ROOM to spare either side. With the 'labels' legend, the labels form a key above a
 * narrow drawing; on a wider one the column layers' labels form the key, and the rest sit at the
 * layers' ends, past the bars of their step, with a gutter right of the plot for the ones that run
 * to its end. With 'key' every label is in the key, and with 'none' there are no labels. Each axis
 * title takes a row from the plot area.
 */
export function drawPlot(
  size: { name: string; width: number; height: number },
  layers: Layer[],
  axes: PlotAxes,
): Drawing {
  const { width, height } = size
  const narrow = width < NARROW_PLOT
  const labelled = labelledLayers(layers, dataExtent(layers)[1])
  const columnLabels = labelledColumns(layers)
  const legend = axes.legend ?? 'labels'
  // Every label is in the key with the 'key' legend, and on a narrow drawing; otherwise only the
  // column layers' are.
  const everyInKey = legend === 'key' || narrow
  const allLabels = [...labelled, ...columnLabels].sort((a, b) => a.layer - b.layer)
  const keyLabels = legend === 'none' ? [] : everyInKey ? allLabels : columnLabels
  const endLabels = legend === 'labels' && !narrow ? labelled : []
  // The rows the axis titles take from the plot area, above it and below it.
  const above = axes.yLabel ? TITLE_ROW : 0
  const below = axes.xLabel ? TITLE_ROW : 0
  const stacked = axes.stacked ?? false
  const stream = stacked === 'stream'
  // Column layers stack only with `stacked`: a streamgraph holds none (areaSpans).
  const stackColumns = stacked === true
  const columns = columnSeries(layers, stackColumns)
  const barEnds = columns.flatMap(({ spans }) =>
    spans.flatMap((span) => (span ? [span.low, span.high] : [])),
  )
  const areas = areaSpans(layers, stacked)
  // An area's own values only count where it runs from 0; its edges count everywhere.
  const values = layers.flatMap((layer) => (layer.kind === 'area' ? [] : layerSeries(layer)))
  const areaEdges = areas.flatMap((area) => [...area.low, ...area.high])

  // The plot's least height, under a key of the most rows, as the key isn't laid out yet.
  const keyRoom = keyLabels.length ? KEY_MOST_ROWS * KEY_ROW : 0
  const shortest = height - MARGIN.top - MARGIN.bottom - above - below - keyRoom
  const range = valueRange([...values.flat(), ...barEnds, ...areaEdges], axes.yDomain)
  const [low, high] = padRange(range, stream ? STREAM_ROOM : largestDot(layers), shortest)
  const yValues = stream ? [] : niceTicks(low, high, height < 300 ? 4 : 5)
  const yTexts = tickLabels(yValues, axes.yText)
  const left = yTexts.length
    ? Math.ceil(Math.max(...yTexts.map((text) => labelWidth(text)))) + TICK_GAP + TICK_EDGE
    : NO_TICKS_LEFT

  const reachEnd = endLabels.filter((label) => label.atEnd)
  // The width of the gutter's longest label, or of as much as fits; the rest are cut short.
  const gutterText = Math.min(
    Math.max(0, ...reachEnd.map((label) => labelWidth(label.text))),
    Math.round(width * MOST_GUTTER) - END_LABEL_ROOM,
  )
  const gutter = reachEnd.length ? gutterText + END_LABEL_ROOM : 0
  const key = keyLayout(
    keyLabels.map((label) => label.text),
    left,
    width - MARGIN.right,
  )
  if (key.rows > KEY_MOST_ROWS) {
    throw new Error(
      `Plot: the key above its ${size.name} drawing holds up to ${KEY_MOST_ROWS} rows of labels, and its labels need ${key.rows}. Label fewer layers, or give them shorter labels.`,
    )
  }

  const plot = {
    top: MARGIN.top + key.rows * KEY_ROW + above,
    right: width - MARGIN.right - gutter,
    bottom: height - MARGIN.bottom - below,
    left,
  }
  const { domain: xDomain, x, ticks } = xScale(layers, axes, plot)
  const yDomain: Extent = stream ? [low, high] : [yValues[0], yValues[yValues.length - 1]]
  const y = linearScale(yDomain, [plot.bottom, plot.top])
  const frame = { stacked: stackColumns, x, y }
  checkBarWidth(columns, frame, size.name)
  const bars = layerBars(layers.length, columns, frame)
  const dots = layoutDots(layers.length, columns, frame, plot.top, size.name)

  /**
   * Where a label points, in px: its layer's end, past the bars of its step's group if any; an
   * area's is the middle of its end.
   */
  const end = ({ layer: i, at }: LabelledLayer) => {
    const layer = layers[i]
    if (layer.kind === 'points') {
      return { x: x(layer.x[at] as number) + pointRadius(layer, at), y: y(layer.y[at] as number) }
    }
    if (layer.kind === 'area') {
      const { low, high } = areas[i]
      const middle = ((low[at] as number) + (high[at] as number)) / 2
      return { x: groupEnd(at, columns, frame), y: y(middle) }
    }
    return { x: groupEnd(at, columns, frame), y: y(labelledSeries(layer)[at] as number) }
  }
  const placing = endLabels.map((label) => ({
    ...end(label),
    atEnd: label.atEnd,
    text: label.atEnd ? fitLabel(label.text, gutterText) : label.text,
    emphasis: label.emphasis,
  }))

  return {
    name: size.name,
    width,
    height,
    plot,
    xDomain,
    yDomain,
    x,
    y,
    yTicks: yValues.map((value, i) => ({ at: y(value), text: yTexts[i] })),
    xTicks: ticks,
    bars,
    dots,
    areas,
    barShadows: barsCastShadows(columns, frame),
    stacked,
    labels: placeEndLabels(placing, { plot, gutter }).map((label) => ({
      ...label,
      layer: endLabels[label.item].layer,
    })),
    key: key.items.map((item, i) => ({ ...item, layer: keyLabels[i].layer })),
    titles: placeAxisTitles(axes.xLabel, axes.yLabel, plot, {
      left: TICK_EDGE,
      right: width - MARGIN.right,
    }),
  }
}
