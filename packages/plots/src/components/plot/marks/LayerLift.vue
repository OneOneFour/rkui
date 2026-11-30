<!--
  Part of `Plot`, which draws it over every layer: the raised copy of a layer that lights up, its
  marks on their hard shadow, hidden until the layer is lit (layer-lift.ts, plot.css). Its shadow
  is two copies of the marks' outline as one path, as a bar's is.
-->
<script setup lang="ts">
import { computed } from 'vue'
import { SHADOW_COPIES } from '../../../shared/shadow'
import { liftOutline } from '../layer-lift'
import type { Layer } from '../layer-items'
import type { Drawing } from '../plot-layout'
import LayerMarks from './LayerMarks.vue'

interface Props {
  /** The layer, as the Plot read it. */
  layer: Layer
  /** Its index among the Plot's layers. */
  index: number
  /** The drawing it is drawn in. */
  drawing: Drawing
  /** The `mask` of its stripes, from `patternMask()`; none without a pattern. */
  mask?: string
  /** The id of the clip a histogram's dots show through, unique on the page. */
  clipId: string
}

const { layer, index, drawing, mask, clipId } = defineProps<Props>()

const outline = computed(() => liftOutline(layer, index, drawing))
</script>

<template>
  <g class="rkui-plot-lift" :data-rkui-plot-layer="index" aria-hidden="true">
    <path
      v-for="copy in SHADOW_COPIES"
      :key="copy"
      :class="[copy, { 'rkui-plot-shadow--line': outline.line }]"
      :d="outline.d"
    />
    <LayerMarks :layer="layer" :index="index" :drawing="drawing" :mask="mask" :clip-id="clipId" />
  </g>
</template>
