<!--
  Part of `Plot`, which draws it: a `PlotColumns`, its bars in `--rkui-plot-hue` with an ink
  outline, and with a pattern, its stripes over them and their outlines again over those
  (FillPatterns). Their shadows are drawn first, for every column layer at once (ColumnShadows).
-->
<script setup lang="ts">
import type { Bar } from '../column-bars'

interface Props {
  /** The layer's bars, placed. */
  bars: Bar[]
  /** The `mask` of the bars' stripes, from `patternMask()`; none without a pattern. */
  mask?: string
}

const { bars, mask } = defineProps<Props>()
</script>

<template>
  <path
    v-for="bar in bars"
    :key="bar.step"
    class="rkui-plot-column rkui-plot-in rkui-plot-in-grow"
    :d="bar.path"
  />
  <template v-if="mask">
    <path
      v-for="bar in bars"
      :key="bar.step"
      class="rkui-pattern-overlay rkui-plot-in rkui-plot-in-grow"
      :d="bar.path"
      :mask="mask"
    />
    <path
      v-for="bar in bars"
      :key="bar.step"
      class="rkui-pattern-edge rkui-plot-in rkui-plot-in-grow"
      :d="bar.path"
    />
  </template>
</template>
