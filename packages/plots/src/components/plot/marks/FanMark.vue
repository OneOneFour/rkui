<!--
  Part of `Plot`, which draws it: a `PlotFan`, its bands as flat steps of `--rkui-plot-hue` cut out
  with ink edges, a heavier one round the outer band, and its median in the hue over an ink casing.
-->
<script setup lang="ts">
import { computed } from 'vue'
import { bandPath, linePath } from '../../../shared/paths'
import type { FanLayer } from '../layer-items'

interface Props {
  /** The PlotFan to draw, as the Plot read it. */
  layer: FanLayer
  /** The px across for a step's index. */
  x: (index: number) => number
  /** The px down for a value. */
  y: (value: number) => number
}

const { layer, x, y } = defineProps<Props>()

const bands = computed(() => layer.bands.map(([low, high]) => bandPath(low, high, x, y)))
const median = computed(() => (layer.median ? linePath(layer.median, x, y) : ''))
</script>

<template>
  <path
    v-for="(band, i) in bands"
    :key="i"
    :class="[
      'rkui-plot-fan-band rkui-plot-in rkui-plot-in-wipe',
      { 'rkui-plot-fan-band--inner': i > 0 },
    ]"
    :d="band"
  />
  <template v-if="median">
    <path class="rkui-plot-casing rkui-plot-in rkui-plot-in-wipe" :d="median" />
    <path class="rkui-plot-line rkui-plot-in rkui-plot-in-wipe" :d="median" />
  </template>
</template>
