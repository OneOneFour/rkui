<!--
  One step of a `ColorScale`, directly inside it: one swatch of the key. The ColorScale draws the
  swatch from this step's props (see scale-slot.ts), so a ScaleStep takes no other attributes:
  `class`, `id` and the rest are dropped.

  @example
  <ScaleStep step="seq-3" label="2 to 5 mm" edge="5 mm" />
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import type { Step } from '../../shared/steps'
import { itemData } from '../../shared/child-items'

interface Props {
  /** The scale step it is filled with, e.g. 'seq-3' or 'warm-2'; `hue`, or 'none', when left out. */
  step?: Step
  /** A palette hue or a hex code to fill it with, for a key of categories; none when left out. */
  hue?: HueOrHex
  /** What the step stands for, such as its range: the swatch's accessible name. */
  label: string
  /** The value at the boundary after this step, shown under the gutter; none when left out. */
  edge?: string
  /** A second, smaller line under the edge, such as the value in another unit; none when left out. */
  edgeNote?: string
  /** Stripes over the swatch, to match a patterned mark: 'hatch', 'cross' or 'dots'; none when left out. */
  pattern?: 'hatch' | 'cross' | 'dots'
}

const { step, hue, label, edge, edgeNote, pattern } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a ScaleStep by itself (in MDX or .astro), for its scale to read. -->
  <component
    is="rkui-plot-scale-step"
    :data-item="itemData({ step, hue, label, edge, edgeNote, pattern })"
  />
</template>
