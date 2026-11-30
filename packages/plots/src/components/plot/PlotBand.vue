<!--
  A quiet range behind the data, directly inside a `Plot`, between `low` and `high` at each x step,
  such as the usual range for the time of year. It is a flat step of the muted colour with a thin
  edge, and a gap where either side has none. Write it before the layers it sits behind: a Plot
  draws its layers in order. The Plot draws it from this layer's props (see layer-slot.ts), so a
  PlotBand takes no other attributes: `class`, `id` and the rest are dropped.

  @example
  <PlotBand :low="[1, 2, 2, 3]" :high="[4, 5, 6, 6]" label="Usual range" />
-->
<script setup lang="ts">
import { itemData } from '../../shared/child-items'

interface Props {
  /** The bottom of the range, one value per x step; null for a gap. */
  low: (number | null)[]
  /** The top of the range, one value per x step; null for a gap. */
  high: (number | null)[]
  /** The range's name, as a quiet label at the end of its top edge, or in the key above a narrow plot; none when left out. */
  label?: string
}

const { low, high, label } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a layer by itself (in MDX or .astro), for its Plot to read. -->
  <component is="rkui-plot-layer" :data-item="itemData({ kind: 'band', low, high, label })" />
</template>
