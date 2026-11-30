<!--
  Part of `Plot`, which draws it: the x axis, a baseline with a short tick and a label at each
  tick. While the data changes, the old ticks fade out and the new ones in (plot-frame.ts).
-->
<script setup lang="ts">
import type { Box, Tick } from '../plot-layout'

interface Props {
  /** The x ticks, each at its px across. */
  ticks: Tick[]
  /** The plot area's edges. */
  plot: Box
}

const { ticks, plot } = defineProps<Props>()

/** How long each tick is, down from the axis. */
const TICK_LENGTH = 4
/** How far below the axis a tick label's baseline sits. */
const LABEL_DROP = 18
</script>

<template>
  <g>
    <line
      class="rkui-plot-axis"
      :x1="plot.left"
      :x2="plot.right"
      :y1="plot.bottom"
      :y2="plot.bottom"
    />
    <template v-for="tick in ticks" :key="`${tick.at} ${tick.text}`">
      <line
        class="rkui-plot-axis"
        :x1="tick.at"
        :x2="tick.at"
        :y1="plot.bottom"
        :y2="plot.bottom + TICK_LENGTH"
        :opacity="tick.opacity"
      />
      <text
        class="rkui-plot-tick"
        :x="tick.at"
        :y="plot.bottom + LABEL_DROP"
        text-anchor="middle"
        :opacity="tick.opacity"
      >
        {{ tick.text }}
      </text>
    </template>
  </g>
</template>
