<!--
  One series as a line, directly inside a `Plot`: one value per x step, with a gap at each null.
  The line is 3px over an ink casing. The Plot draws it from this layer's props (see
  layer-slot.ts), so a PlotLine takes no other attributes: `class`, `id` and the rest are dropped.

  @example
  <PlotLine :values="[3, 4, null, 6, 5]" label="2025" dot />
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** One value per x step, from the first; null for a step with no value, which leaves a gap. */
  values: (number | null)[]
  /** The series' name, as a label at its end, or in the key above a narrow plot; none when left out. */
  label?: string
  /** A palette hue or a hex code; the next series colour when left out. */
  hue?: HueOrHex
  /** How the line joins its values: 'linear', or 'smooth', which never overshoots one; 'linear' when left out. */
  curve?: 'linear' | 'smooth'
  /** A dot on the last value; none when left out. */
  dot?: boolean
}

const { values, label, hue, curve = 'linear', dot } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a layer by itself (in MDX or .astro), for its Plot to read. -->
  <component
    is="rkui-plot-layer"
    :data-item="itemData({ kind: 'line', values, label, hue, curve, dot })"
  />
</template>
