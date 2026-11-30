<!--
  A dashed rule across a `Plot` at one place on its x axis, such as today, a date to note or a
  mean, with its label at the top of the plot: right of the rule, or left of it near the plot's
  end. A marker outside the layers' data stops the build with a clear message. The Plot draws it from
  this layer's props (see layer-slot.ts), so a PlotMarker takes no other attributes: `class`, `id`
  and the rest are dropped.

  @example
  <PlotMarker :x="180" label="30 June" />
-->
<script setup lang="ts">
import { itemData } from '../../shared/child-items'

interface Props {
  /** Where it marks: a number on an x axis of numbers; on an axis of dates or names, a step's index, from 0 for the first value. */
  x: number
  /** What it marks, at the top of the rule; none when left out. */
  label?: string
}

const { x, label } = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a layer by itself (in MDX or .astro), for its Plot to read. -->
  <component is="rkui-plot-layer" :data-item="itemData({ kind: 'marker', x, label })" />
</template>
