<!--
  Part of `Plot`, which draws it: the y axis, a grid line and a label at each tick, with no axis
  line. While the data changes, the old ticks fade out and the new ones in (plot-frame.ts).
-->
<script setup lang="ts">
import { TICK_GAP, type Box, type Tick } from '../plot-layout'

interface Props {
  /** The y ticks, each at its px down. */
  ticks: Tick[]
  /** The plot area's edges. */
  plot: Box
}

const { ticks, plot } = defineProps<Props>()
</script>

<template>
  <g>
    <template v-for="tick in ticks" :key="`${tick.at} ${tick.text}`">
      <line
        class="rkui-plot-grid"
        :x1="plot.left"
        :x2="plot.right"
        :y1="tick.at"
        :y2="tick.at"
        :opacity="tick.opacity"
      />
      <text
        class="rkui-plot-tick"
        :opacity="tick.opacity"
        :x="plot.left - TICK_GAP"
        :y="tick.at"
        text-anchor="end"
        dominant-baseline="middle"
      >
        {{ tick.text }}
      </text>
    </template>
  </g>
</template>
