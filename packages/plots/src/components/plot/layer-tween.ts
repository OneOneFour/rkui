/**
 * Mixing a Plot's layers for a change of data (use-tween.ts): each frame of the change mixes the
 * layers before and after, value by value. Only layers of the same shape mix.
 */
import { lerp, tween } from '../../shared/tween'
import type { Values } from '../../shared/values'
import type { Layer } from './layer-items'

/**
 * `to` with each of its series replaced by `each(from's series, to's series)`. The two have the
 * same kind; a series `from` lacks (a fan's median, a third band) is passed as undefined.
 */
function eachSeries(
  from: Layer,
  to: Layer,
  each: (from: Values | undefined, to: Values) => Values,
): Layer {
  const maybe = (a: Values | undefined, b: Values | undefined) => b && each(a, b)
  switch (to.kind) {
    case 'line':
    case 'columns':
    case 'area':
      return { ...to, values: each((from as typeof to).values, to.values) }
    case 'band':
      return {
        ...to,
        low: each((from as typeof to).low, to.low),
        high: each((from as typeof to).high, to.high),
      }
    case 'whisker': {
      const old = from as typeof to
      return {
        ...to,
        low: each(old.low, to.low),
        high: each(old.high, to.high),
        mid: maybe(old.mid, to.mid),
      }
    }
    case 'fan': {
      const old = from as typeof to
      const bands = to.bands.map(
        ([low, high], i) => [each(old.bands[i]?.[0], low), each(old.bands[i]?.[1], high)] as const,
      )
      return { ...to, bands, median: maybe(old.median, to.median) }
    }
    case 'points': {
      const old = from as typeof to
      const size = Array.isArray(to.size)
        ? each(Array.isArray(old.size) ? old.size : undefined, to.size)
        : to.size
      return { ...to, x: each(old.x, to.x), y: each(old.y, to.y), size }
    }
    case 'histogram': {
      const counts = each((from as typeof to).counts, to.counts ?? [])
      return { ...to, counts: counts.map((count) => count ?? 0) }
    }
    case 'marker':
      return to
  }
}

/**
 * Whether two sets of layers can be mixed: the same kinds, in the same order, and each series of
 * `to` as long as the one before it. A change in the number of steps or points jumps.
 */
export function canMix(from: Layer[], to: Layer[]): boolean {
  if (from.length !== to.length) return false
  return to.every((layer, i) => {
    if (from[i].kind !== layer.kind) return false
    let same = true
    eachSeries(from[i], layer, (a, b) => {
      same &&= a?.length === b.length
      return b
    })
    return same
  })
}

/** Whether two sets of layers hold the same data; a gap of any kind counts as the same. */
export function sameLayers(from: Layer[], to: Layer[]): boolean {
  return JSON.stringify(from) === JSON.stringify(to)
}

/** The layers `t` of the way from `before` to `after`, which `canMix`. */
export function mixLayers(before: Layer[], after: Layer[], t: number): Layer[] {
  return after.map((to, i) => {
    const from = before[i]
    if (from.kind === 'marker' && to.kind === 'marker') return { ...to, x: lerp(from.x, to.x, t) }
    const mixed = eachSeries(from, to, (a, b) => (a ? tween(a, b, t) : b))
    // The bins move with their counts.
    if (from.kind === 'histogram' && mixed.kind === 'histogram') {
      const { edge = 0, run = 1 } = from
      return { ...mixed, edge: lerp(edge, mixed.edge ?? 0, t), run: lerp(run, mixed.run ?? 1, t) }
    }
    // One size for every point, before and after.
    if (
      from.kind === 'points' &&
      mixed.kind === 'points' &&
      typeof from.size === 'number' &&
      typeof mixed.size === 'number'
    ) {
      return { ...mixed, size: lerp(from.size, mixed.size, t) }
    }
    return mixed
  })
}
