/**
 * Where a Plot's area layers run, in values, step by step: each from 0 to its value, on one
 * another up from 0 (`stacked`), or as a streamgraph (`stacked="stream"`), which flows round a
 * moving centre. d3-shape's `stack()` works the streamgraph out: its wiggle offset keeps the
 * layers' slopes as small as it can, and its inside-out order puts the layers that peak earliest
 * in the middle and the ones that peak later further out.
 */
import { stack, stackOffsetWiggle, stackOrderInsideOut } from 'd3-shape'
import { isValue, type Values } from '../../shared/values'
import { LAYER_NAMES, type AreaLayer, type Layer } from './layer-items'

/** How a Plot's columns and areas share their steps: side by side, stacked, or as a streamgraph. */
export type Stacking = boolean | 'stream'

/** An area's bottom and top edges, one value per step each; null where its layer has a gap. */
export interface AreaSpan {
  low: Values
  high: Values
  /** Its place in a streamgraph, from the bottom; none outside one. */
  place?: number
}

/** The edges of an area of no steps, for the layers that aren't areas. */
const NONE: AreaSpan = { low: [], high: [] }

/**
 * Each layer's area, by its index, `stacked` or not; none for the layers that aren't areas. Stops
 * with a clear message when stacked areas have a value below 0, or a streamgraph has a layer
 * other than PlotArea and PlotMarker.
 */
export function areaSpans(layers: Layer[], stacked: Stacking): AreaSpan[] {
  if (stacked === 'stream') checkStream(layers)
  const areas = layers.flatMap((layer, i) => (layer.kind === 'area' ? [{ layer, i }] : []))
  const all = areas.map(({ layer }) => layer)
  if (stacked !== false) checkAmounts(all, stacked)
  const spans = stacked === 'stream' ? streamSpans(all) : stackedSpans(all, stacked)
  const byLayer = layers.map(() => NONE)
  areas.forEach(({ i }, k) => (byLayer[i] = spans[k]))
  return byLayer
}

/** Stops with a clear message when a streamgraph holds a layer that isn't an area or a marker. */
function checkStream(layers: Layer[]): void {
  const other = layers.find((layer) => layer.kind !== 'area' && layer.kind !== 'marker')
  if (other) {
    throw new Error(
      `Plot: a streamgraph (stacked="stream") has no y scale to read, so it holds only PlotArea layers and PlotMarkers; not a ${LAYER_NAMES[other.kind]}.`,
    )
  }
}

/** Stops with a clear message when stacked areas have a value below 0. */
function checkAmounts(areas: AreaLayer[], stacked: true | 'stream'): void {
  for (const area of areas) {
    const below = area.values.find((value) => isValue(value) && value < 0)
    if (below !== undefined) {
      const name = area.label ? ` "${area.label}"` : ''
      const how = stacked === 'stream' ? 'A streamgraph (stacked="stream")' : 'Stacked areas'
      throw new Error(
        `Plot: ${how} stack amounts of 0 or more, up from 0, and a PlotArea${name} has ${below}. Leave \`stacked\` off to draw each area from 0, or use PlotColumns, which stack values below 0 down from it.`,
      )
    }
  }
}

/** How many steps the areas have: as many as the longest has values. */
function stepCount(areas: AreaLayer[]): number {
  return Math.max(0, ...areas.map((area) => area.values.length))
}

/**
 * The areas each from 0 to its value, down to one below 0, or `stacked`, on one another in order
 * up from 0. A gap in a stacked area stacks as 0: only that area has the gap, and the ones above
 * it carry on, down by its height there.
 */
function stackedSpans(areas: AreaLayer[], stacked: boolean): AreaSpan[] {
  const tops = Array.from({ length: stepCount(areas) }, () => 0)
  return areas.map(({ values }) => {
    const low: (number | null)[] = []
    const high: (number | null)[] = []
    tops.forEach((top, i) => {
      const value = values[i]
      const from = stacked ? top : 0
      low.push(isValue(value) ? Math.min(from, from + value) : null)
      high.push(isValue(value) ? Math.max(from, from + value) : null)
      if (stacked && isValue(value)) tops[i] = top + value
    })
    return { low, high }
  })
}

/** The areas as a streamgraph, each with its place in it. A gap stacks as 0, as in stacked areas. */
function streamSpans(areas: AreaLayer[]): AreaSpan[] {
  const steps = Array.from({ length: stepCount(areas) })
  const at = (k: number, i: number) => areas[k].values[i]
  const layout = stack<unknown, number>()
    .keys(areas.map((_, k) => k))
    .value((_, k, i) => (isValue(at(k, i)) ? (at(k, i) as number) : 0))
    .order(stackOrderInsideOut)
    .offset(stackOffsetWiggle)
  return layout(steps).map((series, k) => ({
    low: series.map(([low], i) => (isValue(at(k, i)) ? low : null)),
    high: series.map(([, high], i) => (isValue(at(k, i)) ? high : null)),
    place: series.index,
  }))
}
