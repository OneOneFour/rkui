/**
 * Which of a Plot's layers its labels name, and where. A label at a layer's end points at a line's
 * last value, a band's top, a fan's median, a whisker's dot, the middle of an area's end or a
 * points layer's rightmost point.
 * A column layer's or histogram's label is in the key above the plot instead, at every size. Markers label their
 * own rule.
 */
import { NEAR_END } from '../../shared/labels'
import { isValue, lastDefined, type Values } from '../../shared/values'
import type { Layer, PointsLayer } from './layer-items'

/** A layer's label in the key above the plot. */
export interface KeyLabel {
  /** The layer's index in the Plot. */
  layer: number
  text: string
}

/** A layer with a label at its end, and the step or point the label points at. */
export interface LabelledLayer extends KeyLabel {
  /** Bold; only a band's label is quiet. */
  emphasis: boolean
  /** The index of the step, or for points of the point, the label points at. */
  at: number
  /** Whether that is at the x axis's end, or near it. A points layer's always is. */
  atEnd: boolean
}

/**
 * The series a step layer's label points at the end of: a line's, a band's top, a fan's median;
 * an area's values, whose last says which step its label points at.
 */
export function labelledSeries(layer: Layer): Values {
  if (layer.kind === 'line' || layer.kind === 'area') return layer.values
  if (layer.kind === 'band') return layer.high
  if (layer.kind === 'whisker') return layer.mid ?? layer.high
  if (layer.kind === 'fan') return layer.median ?? layer.bands[0][1]
  return []
}

/** The index of the point furthest right that has both its values; -1 when none has. */
function rightmost({ x, y }: PointsLayer): number {
  let found = -1
  x.forEach((value, i) => {
    if (isValue(value) && isValue(y[i]) && (found < 0 || value > (x[found] as number))) found = i
  })
  return found
}

/**
 * The layers labelled at their ends, in order: those with a label and something to point it at,
 * other than markers and column layers. `last` is the index of the x axis's last step.
 */
export function labelledLayers(layers: Layer[], last: number): LabelledLayer[] {
  return layers.flatMap((layer, i) => {
    if (!layer.label || ['marker', 'columns', 'histogram'].includes(layer.kind)) return []
    const points = layer.kind === 'points'
    const at = points ? rightmost(layer) : lastDefined(labelledSeries(layer))
    if (at < 0) return []
    const atEnd = points || at >= last - NEAR_END
    return [{ layer: i, text: layer.label, emphasis: layer.kind !== 'band', at, atEnd }]
  })
}

/**
 * The column layers and histograms with a label, in order, which the key above the plot names at
 * every size; a layer of only 0s and nulls, with no bars, too.
 */
export function labelledColumns(layers: Layer[]): KeyLabel[] {
  return layers.flatMap((layer, i) =>
    (layer.kind === 'columns' || layer.kind === 'histogram') && layer.label
      ? [{ layer: i, text: layer.label }]
      : [],
  )
}
