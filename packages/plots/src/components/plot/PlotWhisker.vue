<!--
  Ranges at single x steps, directly inside a `Plot`: a cased stroke from `low` to `high` at each
  step where both have a value, with a dot at `mid`. Leave a step null for no whisker there. The
  Plot draws it from this layer's props (see layer-slot.ts), so a PlotWhisker takes no other
  attributes: `class`, `id` and the rest are dropped.

  @example
  <PlotWhisker :low="[null, 2, null, 3]" :high="[null, 6, null, 8]" :mid="[null, 4, null, 5]" />
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** The bottom of each whisker, one value per x step; null where there is none. */
  low: (number | null)[]
  /** The top of each whisker, one value per x step; null where there is none. */
  high: (number | null)[]
  /** A dot on each whisker, one value per x step; no dots when left out. */
  mid?: (number | null)[]
  /** The whiskers' name, as a label at the last one, or in the key above a narrow plot; none when left out. */
  label?: string
  /** A palette hue or a hex code; the next series colour when left out. */
  hue?: HueOrHex
}

const { low, high, mid, label, hue } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a layer by itself (in MDX or .astro), for its Plot to read. -->
  <component
    is="rkui-plot-layer"
    :data-item="itemData({ kind: 'whisker', low, high, mid, label, hue })"
  />
</template>
