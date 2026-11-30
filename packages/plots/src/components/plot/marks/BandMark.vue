<!--
  Part of `Plot`, which draws it: a `PlotBand`, a flat step of the quiet colour with a thin edge.
-->
<script setup lang="ts">
import { computed } from 'vue'
import { bandPath } from '../../../shared/paths'
import type { BandLayer } from '../layer-items'

interface Props {
  /** The PlotBand to draw, as the Plot read it. */
  layer: BandLayer
  /** The px across for a step's index. */
  x: (index: number) => number
  /** The px down for a value. */
  y: (value: number) => number
}

const { layer, x, y } = defineProps<Props>()

const path = computed(() => bandPath(layer.low, layer.high, x, y))
</script>

<template>
  <path class="rkui-plot-band rkui-plot-in rkui-plot-in-wipe" :d="path" />
</template>
