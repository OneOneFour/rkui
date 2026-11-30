<!--
  Part of `Plot`, which draws it: a `PlotHistogram` with `dots`, a dot in `--rkui-plot-hue` with an
  ink outline for each value (histogram-dots.ts). The dots show only below the room above the plot
  area they drop through as they come in (plot-motion.css), so they are hidden while they wait.
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { Dot } from '../histogram-dots'

interface Props {
  /** The layer's dots, placed. */
  dots: Dot[]
  /** Every dot's radius, in px. */
  r: number
  /** How far down the drawing the dots first show, in px. */
  top: number
  /** The drawing's width and height, in px. */
  width: number
  height: number
  /** The id of the clip they show through, unique on the page. */
  clipId: string
}

const { dots, r, top, width, height, clipId } = defineProps<Props>()

/** How high a dot bounces as it lands, as a share of its radius. */
const BOUNCE = 0.6

const vars = computed(() => ({ '--rkui-plot-bounce': `${Math.round(r * BOUNCE * 10) / 10}px` }))
</script>

<template>
  <clipPath :id="clipId">
    <rect x="0" :y="top" :width="width" :height="height - top" />
  </clipPath>
  <g :clip-path="`url(#${clipId})`" :style="vars">
    <circle
      v-for="(dot, i) in dots"
      :key="i"
      class="rkui-plot-point rkui-plot-in rkui-plot-in-drop"
      :cx="dot.cx"
      :cy="dot.cy"
      :r="r"
      :style="{ '--rkui-plot-drop': `${dot.drop}px`, '--rkui-plot-at': dot.at }"
    />
  </g>
</template>
