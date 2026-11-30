<!--
  One row of a `ValueRows`, directly inside it: a label, and a value with its range. The ValueRows
  draws the row from this one's props (see value-slot.ts), so a ValueRow takes no other
  attributes: `class`, `id` and the rest are dropped.

  @example
  <ValueRow label="Adelie, female" :value="3369" :low="2850" :high="3900" hue="coral" />
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** What the row is, shown at its start. */
  label: string
  /** The row's value, drawn as a dot. */
  value: number
  /** The low end of its range, at or below `value`, where its whisker starts. */
  low: number
  /** The high end of its range, at or above `value`, where its whisker ends. */
  high: number
  /** A palette hue or a hex code; the ValueRows' `hue` when left out. */
  hue?: HueOrHex
}

const { label, value, low, high, hue } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a row by itself (in MDX or .astro), for its ValueRows to read. -->
  <component is="rkui-plot-value-row" :data-item="itemData({ label, value, low, high, hue })" />
</template>
