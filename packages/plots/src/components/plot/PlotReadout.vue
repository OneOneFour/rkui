<!--
  A readout of a `Plot`'s values, one x step at a time, directly inside the Plot, after its layers:
  `lines` holds the page's own words for each step. In a Plot with PlotHistograms each step is a
  bin, and `lines` may be left out: the readout then gives each bin's edges and counts, such as
  '190 to 195: 12', or '190 to 195: Adelie 12, Gentoo 3' for several, and a PlotLine's dot is its
  value at the bin's middle. PlotPoints have no steps: a Plot of only points has no readout. The plot becomes one tab stop, a slider over
  the steps: the arrow keys move a step, Page Up and Page Down a week on a day axis (a year on a
  month axis, otherwise 10 steps), and Home and End go to the ends. The pointer moves it too, and
  a sideways drag on a touch screen. A rule marks the step, each PlotLine's value there gets a
  dot, and the step's words show in a tooltip over it and are the slider's value text, which a
  screen reader speaks as it moves. Escape hides it. The words for the step shown are also written
  under the plot, and follow it.

  A Plot with a PlotReadout runs in the browser: in an Astro page it needs `client:visible`.
  Without it, the plot is drawn as usual, with the words for `start` under it, and no slider. The
  Plot draws the readout from this layer's props (see layer-slot.ts), so a PlotReadout takes no
  other attributes: `class`, `id` and the rest are dropped.

  @example
  <Plot client:visible label="Daily high, Central Park" unit="°C" start="2025-01-01">
    <PlotLine :values="recent" label="2025" />
    <PlotReadout label="Daily high, day by day" :lines="words" />
  </Plot>
-->
<script setup lang="ts">
import { itemData } from '../../shared/child-items'

interface Props {
  /** The slider's accessible name, such as 'Daily high, day by day'. */
  label: string
  /** The page's words for each x step, from the first: one string per step, such as '12 Mar: 8 °C'. Required, except in a Plot with PlotHistograms, which gives each bin's edges and counts when left out. */
  lines?: string[]
  /** The step shown first, and again when the pointer leaves: its index, from 0; the last step when left out. */
  start?: number
}

const { label, lines, start } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a layer by itself (in MDX or .astro), for its Plot to read. -->
  <component is="rkui-plot-layer" :data-item="itemData({ kind: 'readout', label, lines, start })" />
</template>
