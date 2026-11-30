<!--
  Part of `Plot`, which draws it: one layer's marks in one drawing, whichever kind it is. The Plot
  draws it once for each layer, and again in a lit layer's raised copy (LayerLift).
-->
<script setup lang="ts">
import type { Layer } from '../layer-items'
import type { Drawing } from '../plot-layout'
import AreaMark from './AreaMark.vue'
import BandMark from './BandMark.vue'
import ColumnMark from './ColumnMark.vue'
import DotsMark from './DotsMark.vue'
import FanMark from './FanMark.vue'
import LineMark from './LineMark.vue'
import PointMark from './PointMark.vue'
import RuleMark from './RuleMark.vue'
import WhiskerMark from './WhiskerMark.vue'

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
</script>

<template>
  <LineMark v-if="layer.kind === 'line'" :layer="layer" :x="drawing.x" :y="drawing.y" />
  <BandMark v-else-if="layer.kind === 'band'" :layer="layer" :x="drawing.x" :y="drawing.y" />
  <FanMark v-else-if="layer.kind === 'fan'" :layer="layer" :x="drawing.x" :y="drawing.y" />
  <WhiskerMark v-else-if="layer.kind === 'whisker'" :layer="layer" :x="drawing.x" :y="drawing.y" />
  <RuleMark
    v-else-if="layer.kind === 'marker'"
    :layer="layer"
    :x="drawing.x"
    :plot="drawing.plot"
  />
  <PointMark v-else-if="layer.kind === 'points'" :layer="layer" :x="drawing.x" :y="drawing.y" />
  <DotsMark
    v-else-if="layer.kind === 'histogram' && layer.dots && drawing.dots"
    :dots="drawing.dots.dots[index]"
    :r="drawing.dots.r"
    :top="drawing.dots.top"
    :width="drawing.width"
    :height="drawing.height"
    :clip-id="clipId"
  />
  <ColumnMark
    v-else-if="layer.kind === 'columns' || layer.kind === 'histogram'"
    :bars="drawing.bars[index]"
    :mask="mask"
  />
  <AreaMark
    v-else-if="layer.kind === 'area'"
    :layer="layer"
    :span="drawing.areas[index]"
    :x="drawing.x"
    :y="drawing.y"
    :mask="mask"
  />
</template>
