/**
 * What a Plot draws, moving rather than jumping when a widget changes its data: `target` is the
 * layers and their drawings, and the result is what to show. When they change, it shows the
 * frames between what was on screen and the new ones, on each animation frame for
 * --rkui-duration-slide, eased as CSS's plain `ease` (layer-tween.ts mixes the layers, and
 * plot-frame.ts the drawings). It jumps instead under reduced motion, where the token is 0, and
 * for a change it can't show as a move (`canMove`). It starts watching once the Plot is mounted,
 * so on the server, and in a static Plot that never wakes up, it only returns `target`.
 */
import { timeOf } from '@oneonefour/rkui/shared/css-time.js'
import { computed, onBeforeUnmount, onMounted, shallowRef, watch, type ComputedRef } from 'vue'
import { canMix, mixLayers, sameLayers } from './layer-tween'
import type { Layer } from './layer-items'
import { frameDrawing } from './plot-frame'
import type { Drawing } from './plot-layout'

/** What a Plot draws: its layers, and their drawing at each size. */
export interface Shown {
  layers: Layer[]
  drawings: Drawing[]
}

/** The names of a Plot's drawings, in order. */
const names = (shown: Shown) => shown.drawings.map((drawing) => drawing.name).join()

/** The order of a streamgraph's areas, from the bottom; the same for every drawing. */
const streamOrder = (shown: Shown) => shown.drawings[0]?.areas.map((area) => area.place).join()

/**
 * Whether a change from `from` to `next` can be shown as the marks moving: the same drawings, the
 * column and area layers stacked as before, a streamgraph's areas in the same order, layers that
 * can mix, and data that has changed. The three drawings giving way to the one a readout
 * measures, a resize, a change of `stacked` and a streamgraph's areas changing places jump.
 */
function canMove(from: Shown, next: Shown): boolean {
  return (
    names(from) === names(next) &&
    from.drawings[0]?.stacked === next.drawings[0]?.stacked &&
    streamOrder(from) === streamOrder(next) &&
    canMix(from.layers, next.layers) &&
    !sameLayers(from.layers, next.layers)
  )
}

/** What to show for `target`, moving from what was on screen each time it changes. */
export function useTween(target: ComputedRef<Shown>): ComputedRef<Shown> {
  const between = shallowRef<Shown>()
  let request = 0

  const stop = () => {
    cancelAnimationFrame(request)
    between.value = undefined
  }

  const change = (next: Shown, previous: Shown) => {
    const from = between.value ?? previous
    stop()
    const duration = timeOf(document.documentElement, '--rkui-duration-slide')
    if (duration === 0 || !canMove(from, next)) return
    // An animation with no element to move, only for its progress: `ease` applied to the time.
    const timing = new Animation(new KeyframeEffect(null, null, { duration, easing: 'ease' }))
    timing.play()
    const step = () => {
      const t = timing.effect?.getComputedTiming().progress
      if (t == null) return stop()
      const layers = mixLayers(from.layers, next.layers, t)
      const drawings = next.drawings.map((to, i) => frameDrawing(from.drawings[i], to, layers, t))
      between.value = { layers, drawings }
      request = requestAnimationFrame(step)
    }
    step()
  }

  // Watching from mount, when the first render has read the slot: a watch made in setup would
  // read it there, which Vue warns of.
  onMounted(() => watch(target, change))
  onBeforeUnmount(stop)
  return computed(() => between.value ?? target.value)
}
