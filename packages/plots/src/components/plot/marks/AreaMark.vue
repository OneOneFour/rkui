<!--
  Part of `Plot`, which draws it: a `PlotArea`, a flat fill of `--rkui-plot-hue` between its edges,
  with an ink outline, and with a pattern, its stripes over it and its outline again over those
  (FillPatterns).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { bandPath } from '../../../shared/paths'
import type { AreaSpan } from '../area-spans'
import type { AreaLayer } from '../layer-items'

interface Props {
  /** The PlotArea to draw, as the Plot read it. */
  layer: AreaLayer
  /** Its edges, in values: from 0, or stacked. */
  span: AreaSpan
  /** The px across for a step's index. */
  x: (index: number) => number
  /** The px down for a value. */
  y: (value: number) => number
  /** The `mask` of its stripes, from `patternMask()`; none without a pattern. */
  mask?: string
}

const { layer, span, x, y, mask } = defineProps<Props>()

const path = computed(() => bandPath(span.low, span.high, x, y, layer.curve))
</script>

<template>
  <path class="rkui-plot-area rkui-plot-in rkui-plot-in-wipe" :d="path" />
  <template v-if="mask">
    <path class="rkui-pattern-overlay rkui-plot-in rkui-plot-in-wipe" :d="path" :mask="mask" />
    <path class="rkui-pattern-edge rkui-plot-in rkui-plot-in-wipe" :d="path" />
  </template>
</template>
