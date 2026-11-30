<!--
  A dot at each point (`x[i]`, `y[i]`), directly inside a `Plot`: a fill with an ink outline. The
  x values are numbers on the Plot's x axis, which is numbers (a Plot with `start` or `x-names`
  stops the build), off its step grid, and they share it with the other layers, such as a PlotLine
  through them on `x-start` and `x-step`. With points, the x axis is rounded out to round ticks.
  Both axes leave room for the largest dot at either end, so it stays inside the plot. Leave a point's `x` or `y`
  null for no dot there. The Plot draws them from this layer's props (see layer-slot.ts), so a
  PlotPoints takes no other attributes: `class`, `id` and the rest are dropped.

  @example
  <PlotPoints :x="[39.1, 39.5, 40.3]" :y="[18.7, 17.4, 18]" label="Adelie" />
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** Each point's x value, a number on the Plot's x axis; null for a point with no dot. */
  x: (number | null)[]
  /** Each point's y value, as many as `x`; null for a point with no dot. */
  y: (number | null)[]
  /** Each dot's radius in px, 0 or more: one number for every point, or one per point; 4 when left out. */
  size?: number | (number | null)[]
  /** The series' name, as a label right of its rightmost dot, or in the key above a narrow plot; none when left out. */
  label?: string
  /** A palette hue or a hex code; the next series colour when left out. */
  hue?: HueOrHex
}

const { x, y, size, label, hue } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a layer by itself (in MDX or .astro), for its Plot to read. -->
  <component
    is="rkui-plot-layer"
    :data-item="itemData({ kind: 'points', x, y, size, label, hue })"
  />
</template>
