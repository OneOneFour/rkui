<!--
  Part of `Plot`, which draws it: a `PlotWhisker`, a stroke in `--rkui-plot-hue` over an ink
  casing from low to high at each step where both have a value, with a dot at mid.
-->
<script setup lang="ts">
import { computed } from 'vue'
import { isValue } from '../../../shared/values'
import type { WhiskerLayer } from '../layer-items'

interface Props {
  /** The PlotWhisker to draw, as the Plot read it. */
  layer: WhiskerLayer
  /** The px across for a step's index. */
  x: (index: number) => number
  /** The px down for a value. */
  y: (value: number) => number
}

const { layer, x, y } = defineProps<Props>()

/** How far up its whisker's stroke a mid dot sits, from 0 at low to 1 at high, as it comes in. */
function reach(low: number, high: number, mid: number): number {
  return high === low ? 0 : Math.round((100 * (mid - low)) / (high - low)) / 100
}

const whiskers = computed(() =>
  layer.low.flatMap((low, i) => {
    const high = layer.high[i]
    const mid = layer.mid?.[i]
    if (!isValue(low) || !isValue(high)) return []
    const dot = isValue(mid)
      ? { y: y(mid), vars: { '--rkui-plot-reach': reach(low, high, mid) } }
      : undefined
    return [{ x: x(i), low: y(low), high: y(high), dot }]
  }),
)
</script>

<template>
  <template v-for="(whisker, i) in whiskers" :key="i">
    <line
      class="rkui-plot-whisker-casing rkui-plot-in rkui-plot-in-draw"
      pathLength="1"
      :x1="whisker.x"
      :x2="whisker.x"
      :y1="whisker.low"
      :y2="whisker.high"
    />
    <line
      class="rkui-plot-whisker rkui-plot-in rkui-plot-in-draw"
      pathLength="1"
      :x1="whisker.x"
      :x2="whisker.x"
      :y1="whisker.low"
      :y2="whisker.high"
    />
    <circle
      v-if="whisker.dot"
      class="rkui-plot-dot rkui-plot-in rkui-plot-in-pop rkui-plot-in-late"
      :style="whisker.dot.vars"
      :cx="whisker.x"
      :cy="whisker.dot.y"
      r="4"
    />
  </template>
</template>
