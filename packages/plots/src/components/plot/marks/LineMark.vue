<!--
  Part of `Plot`, which draws it: a `PlotLine`, in `--rkui-plot-hue` over an ink casing, with a
  dot on its last value when it has `dot`.
-->
<script setup lang="ts">
import { computed } from 'vue'
import { linePath } from '../../../shared/paths'
import { lastDefined } from '../../../shared/values'
import { DOT_RADIUS, type LineLayer } from '../layer-items'

interface Props {
  /** The PlotLine to draw, as the Plot read it. */
  layer: LineLayer
  /** The px across for a step's index. */
  x: (index: number) => number
  /** The px down for a value. */
  y: (value: number) => number
}

const { layer, x, y } = defineProps<Props>()

const path = computed(() => linePath(layer.values, x, y, layer.curve))
const end = computed(() => {
  const k = lastDefined(layer.values)
  return k < 0 ? undefined : { x: x(k), y: y(layer.values[k] as number) }
})
</script>

<template>
  <path class="rkui-plot-casing rkui-plot-in rkui-plot-in-wipe" :d="path" />
  <path class="rkui-plot-line rkui-plot-in rkui-plot-in-wipe" :d="path" />
  <circle
    v-if="layer.dot && end"
    class="rkui-plot-dot rkui-plot-in rkui-plot-in-pop rkui-plot-in-late"
    :cx="end.x"
    :cy="end.y"
    :r="DOT_RADIUS"
  />
</template>
