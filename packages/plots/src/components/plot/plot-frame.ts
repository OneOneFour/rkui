/**
 * A frame of a Plot's data changing in a widget (use-tween.ts): one drawing `t` of the way from
 * the one on screen before the change to the new one. The marks move: the axes' domains and the
 * plot area are mixed, the scales made again from them, the bars placed again from the layers
 * between, and the areas' edges mixed. A value between two values lies between the domains that
 * held them, so no mark leaves the plot. Stacked areas keep their order, and use-tween.ts jumps
 * when a streamgraph's order changes, so no area passes through another. The text doesn't move:
 * the labels are the new drawing's, and the ticks cross-fade, the old ones out where they were and
 * the new ones in where they will be.
 */
import { linearScale, type Extent } from '../../shared/scale'
import { lerp, tween } from '../../shared/tween'
import { columnSeries, layerBars } from './column-bars'
import { layoutDots } from './histogram-dots'
import type { Layer } from './layer-items'
import type { Box, Drawing, Tick } from './plot-layout'

/** The box `t` of the way from `from` to `to`. */
function mixBox(from: Box, to: Box, t: number): Box {
  return {
    top: lerp(from.top, to.top, t),
    right: lerp(from.right, to.right, t),
    bottom: lerp(from.bottom, to.bottom, t),
    left: lerp(from.left, to.left, t),
  }
}

/** The domain `t` of the way from `from` to `to`. */
function mixDomain(from: Extent, to: Extent, t: number): Extent {
  return [lerp(from[0], to[0], t), lerp(from[1], to[1], t)]
}

/** How far in a leaving tick must still be to carry on fading when a change cuts in. */
const STILL_SHOWN = 0.5

/**
 * The ticks `t` of the way from `from` to `to`: a tick in both stays, one only in `from` fades
 * out, and one only in `to` fades in. `from` may be a frame of a change cut short: a tick there
 * fades in from as far in as it was, and a leaving one already under STILL_SHOWN goes, so that a
 * run of changes, such as a slider dragged, doesn't pile the ticks up.
 */
function fadeTicks(from: Tick[], to: Tick[], t: number): Tick[] {
  const key = (tick: Tick) => `${tick.at} ${tick.text}`
  const before = new Map(from.map((tick) => [key(tick), tick.opacity ?? 1]))
  const after = new Set(to.map(key))
  const leaving = from
    .filter((tick) => !after.has(key(tick)) && (tick.opacity ?? 1) >= STILL_SHOWN)
    .map((tick) => ({ ...tick, opacity: (tick.opacity ?? 1) * (1 - t) }))
  const coming = to.map((tick) => {
    const was = before.get(key(tick)) ?? 0
    return was === 1 ? tick : { ...tick, opacity: lerp(was, 1, t) }
  })
  return [...leaving, ...coming]
}

/** The drawing `t` of the way from `from` to `to`, for `layers`, the layers between. */
export function frameDrawing(from: Drawing, to: Drawing, layers: Layer[], t: number): Drawing {
  const plot = mixBox(from.plot, to.plot, t)
  const xDomain = mixDomain(from.xDomain, to.xDomain, t)
  const yDomain = mixDomain(from.yDomain, to.yDomain, t)
  const x = linearScale(xDomain, [plot.left, plot.right])
  const y = linearScale(yDomain, [plot.bottom, plot.top])
  const stacked = to.stacked === true
  const columns = columnSeries(layers, stacked)
  const frame = { stacked, x, y }
  return {
    ...to,
    plot,
    xDomain,
    yDomain,
    x,
    y,
    xTicks: fadeTicks(from.xTicks, to.xTicks, t),
    yTicks: fadeTicks(from.yTicks, to.yTicks, t),
    bars: layerBars(layers.length, columns, frame),
    dots: layoutDots(layers.length, columns, frame, plot.top, to.name),
    areas: to.areas.map((area, i) => ({
      ...area,
      low: tween(from.areas[i].low, area.low, t),
      high: tween(from.areas[i].high, area.high, t),
    })),
  }
}
