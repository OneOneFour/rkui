<!--
  A bar at each x step, directly inside a `Plot`: from 0 up to a positive value, or down to a
  negative one, a flat fill with an ink outline, or with `raised` on the hard shadow. Leave a step
  null for no bar there. Several
  PlotColumns sit side by side at each step, in order, or on one another with `stacked` on the
  Plot. Bars are upright only: there are no horizontal bars.

  A bar is 4px wide at the least, so its colour shows inside its outline. A Plot whose bars would
  be thinner on any of its drawings (the narrow one first) stops the build with a clear message:
  stack the layers, or use fewer steps.

  A `pattern` lays stripes over the bars' fill, and over the layer's swatch in the key, so layers
  stay apart without colour.

  The Plot draws the bars from this layer's props (see layer-slot.ts), so a PlotColumns takes no
  other attributes: `class`, `id` and the rest are dropped.

  @example
  <Plot label="Penguins by island" :x-names="['Biscoe', 'Dream', 'Torgersen']" stacked>
    <PlotColumns :values="[44, 55, 47]" label="Adelie" />
    <PlotColumns :values="[0, 68, 0]" label="Chinstrap" />
  </Plot>
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** One value per x step, from the first; null for a step with no bar. */
  values: (number | null)[]
  /** The series' name, in the key above the plot, even where it has no bars; none when left out. */
  label?: string
  /** A palette hue or a hex code; the next series colour when left out. */
  hue?: HueOrHex
  /** Stripes over the bars' fill, and over the swatch in the key: 'hatch', 'cross' or 'dots'; none when left out. */
  pattern?: 'hatch' | 'cross' | 'dots'
  /** Casts the hard shadow under the bars; flat when left out. */
  raised?: boolean
}

const { values, label, hue, pattern, raised = false } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a layer by itself (in MDX or .astro), for its Plot to read. -->
  <component
    is="rkui-plot-layer"
    :data-item="itemData({ kind: 'columns', values, label, hue, pattern, raised })"
  />
</template>
