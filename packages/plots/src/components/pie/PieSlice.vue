<!--
  One slice of a `Pie`, directly inside it. The Pie draws the slice from this one's props (see
  pie-slot.ts), so a PieSlice takes no other attributes: `class`, `id` and the rest are dropped.

  @example
  <PieSlice :value="146" label="Adelie" hue="teal" pattern="hatch" />
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** The slice's value, 0 or more: its share of the pie is its share of all the slices' values. */
  value: number
  /** What the slice is, written beside it or in the key. */
  label: string
  /** A palette hue or a hex code; the next of the series colours when left out. */
  hue?: HueOrHex
  /** Stripes over the slice's fill, and over its swatch in the key: 'hatch', 'cross' or 'dots'; none when left out. */
  pattern?: 'hatch' | 'cross' | 'dots'
}

const { value, label, hue, pattern } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a slice by itself (in MDX or .astro), for its Pie to read. -->
  <component is="rkui-plot-pie-slice" :data-item="itemData({ value, label, hue, pattern })" />
</template>
