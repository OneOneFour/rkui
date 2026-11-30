<!--
  Nested ranges round a median, directly inside a `Plot`, such as the 10th to 90th and 25th to
  75th percentiles. Each band is a flat step of its hue mixed into the plot's background, the
  outer one lighter, cut out with an ink edge; the median is a line in the hue over an ink casing.
  The Plot draws it from this layer's props (see layer-slot.ts), so a PlotFan takes no other
  attributes: `class`, `id` and the rest are dropped.

  @example
  <PlotFan :bands="[[p10, p90], [p25, p75]]" :median="p50" label="1991–2020" />
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** The bands, outer first, each a pair of series, `[low, high]`, with one value per x step and null for a gap. Bands after the second take the inner step too. */
  bands: [(number | null)[], (number | null)[]][]
  /** The middle line, one value per x step; none when left out. */
  median?: (number | null)[]
  /** The fan's name, as a label at the end of its median (or of its outer band's top), or in the key above a narrow plot; none when left out. */
  label?: string
  /** A palette hue or a hex code for the bands and median; the next series colour when left out. */
  hue?: HueOrHex
}

const { bands, median, label, hue } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a layer by itself (in MDX or .astro), for its Plot to read. -->
  <component
    is="rkui-plot-layer"
    :data-item="itemData({ kind: 'fan', bands, median, label, hue })"
  />
</template>
