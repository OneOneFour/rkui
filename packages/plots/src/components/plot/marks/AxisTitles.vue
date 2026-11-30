<!--
  Part of `Plot`, which draws it: the axes' titles, the x axis's under its tick labels and the y
  axis's along the top left. They never move.
-->
<script setup lang="ts">
import type { AxisTitles } from '../axis-titles'

interface Props {
  /** The titles, placed. */
  titles: AxisTitles
}

const { titles } = defineProps<Props>()
</script>

<template>
  <g>
    <text
      v-if="titles.x"
      class="rkui-plot-axis-title"
      :x="titles.x.x"
      :y="titles.x.y"
      text-anchor="middle"
    >
      {{ titles.x.text }}
    </text>
    <text
      v-if="titles.y"
      class="rkui-plot-axis-title"
      :x="titles.y.x"
      :y="titles.y.y"
      dominant-baseline="middle"
    >
      {{ titles.y.text }}
    </text>
  </g>
</template>
