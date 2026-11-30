<!--
  Part of `Plot`, which draws it: a `PlotPoints`, a dot in `--rkui-plot-hue` with an ink outline at
  each point that has both its values, `size` px in radius.
-->
<script setup lang="ts">
import { computed } from 'vue'
import { round } from '../../../shared/round'
import { isValue } from '../../../shared/values'
import { pointRadius, type PointsLayer } from '../layer-items'

interface Props {
  /** The PlotPoints to draw, as the Plot read it. */
  layer: PointsLayer
  /** The px across for an x value. */
  x: (value: number) => number
  /** The px down for a y value. */
  y: (value: number) => number
}

const { layer, x, y } = defineProps<Props>()

const dots = computed(() =>
  layer.x.flatMap((px, i) => {
    const py = layer.y[i]
    if (!isValue(px) || !isValue(py)) return []
    return [{ cx: round(x(px)), cy: round(y(py)), r: pointRadius(layer, i) }]
  }),
)
</script>

<template>
  <circle
    v-for="(dot, i) in dots"
    :key="i"
    class="rkui-plot-point rkui-plot-in rkui-plot-in-pop"
    :cx="dot.cx"
    :cy="dot.cy"
    :r="dot.r"
  />
</template>
