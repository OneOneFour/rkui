<!--
  One series as a filled area, directly inside a `Plot`: one value per x step, from 0 up to it
  (down to a negative one), in its colour with an ink outline, and a gap at each null. With
  `stacked` on the Plot, the area layers sit on one another in order, up from 0; with
  `stacked="stream"` they form a streamgraph round a moving centre, whose y axis has no ticks.
  Stacked, an area holds no values below 0: a Plot with one stops the build with a clear message.
  A null there stacks as 0: it is a gap in that area only, and the areas above it carry on, down
  by its height there. A `pattern` lays stripes over its fill, and over its swatch in the key, so
  areas stay apart without colour. The Plot draws it from this layer's props (see layer-slot.ts),
  so a PlotArea takes no other attributes: `class`, `id` and the rest are dropped.

  @example
  <Plot label="Electricity by source" start="1990-01-01" interval="year" stacked="stream">
    <PlotArea :values="coal" label="Coal" />
    <PlotArea :values="gas" label="Gas" />
  </Plot>
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** One value per x step, from the first; null for a step with no value, which leaves a gap. */
  values: (number | null)[]
  /** The series' name, as a label at the middle of its end, or in the key above a narrow plot; none when left out. */
  label?: string
  /** A palette hue or a hex code; the next series colour when left out. */
  hue?: HueOrHex
  /** How the edges join their values: 'linear', or 'smooth', which never overshoots one; 'linear' when left out. */
  curve?: 'linear' | 'smooth'
  /** Stripes over its fill, and over its swatch in the key: 'hatch', 'cross' or 'dots'; none when left out. */
  pattern?: 'hatch' | 'cross' | 'dots'
}

const { values, label, hue, curve = 'linear', pattern } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a layer by itself (in MDX or .astro), for its Plot to read. -->
  <component
    is="rkui-plot-layer"
    :data-item="itemData({ kind: 'area', values, label, hue, curve, pattern })"
  />
</template>
