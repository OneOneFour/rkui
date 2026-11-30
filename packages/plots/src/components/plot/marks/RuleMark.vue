<!--
  Part of `Plot`, which draws it: a `PlotMarker`, a dashed rule across the plot with its label at
  the top, right of the rule, or left of it in the last 30% of the plot.
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { MarkerLayer } from '../layer-items'
import type { Box } from '../plot-layout'

interface Props {
  /** The PlotMarker to draw, as the Plot read it. */
  layer: MarkerLayer
  /** The px across for a step's index. */
  x: (index: number) => number
  /** The plot area's edges. */
  plot: Box
}

const { layer, x, plot } = defineProps<Props>()

/** Where the label starts or ends, beside the rule. */
const LABEL_GAP = 4
/** How far below the plot's top the middle of the label sits. */
const LABEL_DROP = 8

const at = computed(() => x(layer.x))
const leftOfRule = computed(() => at.value > plot.left + (plot.right - plot.left) * 0.7)
</script>

<template>
  <line
    class="rkui-plot-rule rkui-plot-in rkui-plot-in-fade"
    :x1="at"
    :x2="at"
    :y1="plot.top"
    :y2="plot.bottom"
  />
  <text
    v-if="layer.label"
    class="rkui-plot-label rkui-plot-label--quiet rkui-plot-in rkui-plot-in-fade"
    :x="at + (leftOfRule ? -LABEL_GAP : LABEL_GAP)"
    :y="plot.top + LABEL_DROP"
    :text-anchor="leftOfRule ? 'end' : 'start'"
    dominant-baseline="middle"
  >
    {{ layer.label }}
  </text>
</template>
