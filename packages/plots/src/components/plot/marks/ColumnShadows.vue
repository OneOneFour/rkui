<!--
  Part of `Plot`, which draws it: the hard shadow of every bar of every `raised` PlotColumns and
  PlotHistogram, drawn once, before the first layer with bars, so that no bar's shadow falls on another bar, beside it or in its
  stack. Each bar's shadow is two copies of it, as a diagram node's is (plot.css).
-->
<script setup lang="ts">
import { SHADOW_COPIES } from '../../../shared/shadow'
import type { Bar } from '../column-bars'

interface Props {
  /** Each layer's bars, by the layer's index; none for the other layers. */
  bars: Bar[][]
  /** Each layer's colour, as its `--rkui-plot-hue`, which a colour shadow is mixed from. */
  hues: Record<string, string>[]
}

const { bars, hues } = defineProps<Props>()
</script>

<template>
  <g>
    <template v-for="copy in SHADOW_COPIES" :key="copy">
      <template v-for="(layerBars, i) in bars" :key="i">
        <g v-if="layerBars.length" :style="hues[i]">
          <path
            v-for="bar in layerBars"
            :key="bar.step"
            :class="[copy, 'rkui-plot-in rkui-plot-in-grow']"
            :d="bar.path"
          />
        </g>
      </template>
    </template>
  </g>
</template>
