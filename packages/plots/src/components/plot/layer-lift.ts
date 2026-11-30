/**
 * Which of a Plot's layers light up, and the outline of a lit layer's raised copy, which its hard
 * shadow is drawn from (marks/LayerLift.vue). Hovering or focusing a layer's line in the key, its
 * end label or its marks lights it: its key line's swatch rises onto a small shadow, and a layer
 * of lines, areas, bars, points or dots rises out of the plot on the hover shadow (plot.css).
 */
import { bandPath, linePath } from '../../shared/paths'
import { round } from '../../shared/round'
import { isValue } from '../../shared/values'
import { pointRadius, type Layer } from './layer-items'
import type { Drawing } from './plot-layout'

/**
 * How many layers can light, from the first: plot.css has a rule for each, as CSS can't match two
 * elements by a number they share.
 */
export const LIT_LAYERS = 16

/** Whether layer `i` lights up: it has a label, and is one of the first LIT_LAYERS. */
export function lights(layer: Layer, i: number): boolean {
  return Boolean(layer.label) && i < LIT_LAYERS
}

/** Whether layer `i` lights up and rises out of the plot as it does: lines, areas, bars, points and dots. */
export function rises(layer: Layer, i: number): boolean {
  return lights(layer, i) && ['line', 'area', 'columns', 'histogram', 'points'].includes(layer.kind)
}

/** One path of circles, each `r` px in radius round (`cx`, `cy`), as two arcs. */
function circlesPath(circles: { cx: number; cy: number; r: number }[]): string {
  return circles
    .map(
      ({ cx, cy, r }) =>
        `M${round(cx - r)},${cy}a${r},${r} 0 1,0 ${round(2 * r)},0a${r},${r} 0 1,0 ${round(-2 * r)},0`,
    )
    .join('')
}

/**
 * The outline of layer `i`'s marks in `drawing`, as one path, for its raised copy's shadow: a
 * line's path, which the shadow strokes (`line`), or the shapes of its area, bars, points or dots,
 * which it fills.
 */
export function liftOutline(
  layer: Layer,
  i: number,
  drawing: Drawing,
): { d: string; line: boolean } {
  const { x, y } = drawing
  if (layer.kind === 'line') return { d: linePath(layer.values, x, y, layer.curve), line: true }
  if (layer.kind === 'area') {
    const { low, high } = drawing.areas[i]
    return { d: bandPath(low, high, x, y, layer.curve), line: false }
  }
  if (layer.kind === 'points') {
    const circles = layer.x.flatMap((px, k) => {
      const py = layer.y[k]
      if (!isValue(px) || !isValue(py)) return []
      return [{ cx: round(x(px)), cy: round(y(py)), r: pointRadius(layer, k) }]
    })
    return { d: circlesPath(circles), line: false }
  }
  if (layer.kind === 'histogram' && layer.dots && drawing.dots) {
    const { r } = drawing.dots
    return { d: circlesPath(drawing.dots.dots[i].map((dot) => ({ ...dot, r }))), line: false }
  }
  return { d: drawing.bars[i].map((bar) => bar.path).join(''), line: false }
}
