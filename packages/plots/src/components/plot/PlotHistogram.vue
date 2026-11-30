<!--
  A histogram, directly inside a `Plot`: `values` counted into bins of one width, drawn as bars,
  or with `dots` as a stack of dots, one dot per value. The values and the bins' edges are numbers
  on the Plot's x axis, which is numbers (a Plot with `start` or `x-names` stops the build), and
  they share it with the other layers: a PlotLine curve on `x-start` and `x-step` in the values'
  units, a PlotMarker at the mean, a PlotNote at an x value. The axis runs over the bins' edges and
  the other layers, with round numbers for ticks. The y axis counts the values in each bin.

  The PlotHistograms in a Plot share their bins, worked out from all their values together: they
  start at the edge at or below the lowest value and run past the highest, and a bin holds the
  values from its low edge up to, not including, its high edge. `bin-width` sets how wide each
  bin is; left out, the Plot picks a width by the Freedman–Diaconis rule, rounded to the nearest
  1, 2 or 5 times a power of ten (at least 1 for whole numbers), and wider again for 40 bins at
  most.
  The edges are multiples of the width, or `bin-start` moves them. Setting either on one
  PlotHistogram sets it for all of them; two that set different ones stop the build.

  Bars touch, with the ink outline between them, flat, or with `raised` on the hard shadow; several PlotHistograms
  sit side by side in each bin, or on one another with `stacked` on the Plot, apart from any
  PlotColumns, which group at their steps. Like columns, a bar is 4px wide at the least, and a `pattern` lays stripes over the bars and the key's swatch.

  With `dots`, each value is one dot, stacked in its bin in rows of as many dots as fit, so a
  stack's top row may be part full and reach a little past its count. Stacked, the layers' dots
  fill one stack. A dot is 6px across at the least: a Plot whose dots would be smaller on any of
  its drawings (the narrow one first) stops the build with a clear message, saying to draw bars
  instead. That keeps the dots form to about 250 values, fewer for a tall, narrow peak; wider bins
  don't help, as a wider bin holds more values. Dots take no pattern. They come in like a Galton
  board: the dots drop into their stacks from above the plot, the bottom rows first, and bounce
  as they land.

  The layer is named in the key above the plot, as column layers are. A PlotReadout stops at each
  bin, and with no `lines` reads out its edges and counts. The Plot draws the histogram from this layer's
  props (see layer-slot.ts), so a PlotHistogram takes no other attributes: `class`, `id` and the
  rest are dropped.

  @example
  <Plot label="Body mass of 333 Palmer penguins" x-label="Body mass, g" y-label="Penguins">
    <PlotHistogram :values="bodyMass" :bin-width="200" dots />
  </Plot>
-->
<script setup lang="ts">
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { itemData } from '../../shared/child-items'

interface Props {
  /** The values to count, in any order; null for one that is missing, which counts in no bin. */
  values: (number | null)[]
  /** The series' name, in the key above the plot; none when left out. */
  label?: string
  /** A palette hue or a hex code; the next series colour when left out. */
  hue?: HueOrHex
  /** Stripes over the bars' fill, and over the swatch in the key: 'hatch', 'cross' or 'dots'; none when left out, and none with `dots`. */
  pattern?: 'hatch' | 'cross' | 'dots'
  /** Draws a dot for each value, stacked in its bin, in place of the bars. */
  dots?: boolean
  /** How wide each bin is, in the values' units, for every PlotHistogram in the Plot; a round width picked for the values when left out. */
  binWidth?: number
  /** An edge between two bins, which the others are `bin-width` apart from, for every PlotHistogram in the Plot; 0 when left out, so the edges are multiples of the width. */
  binStart?: number
  /** Casts the hard shadow under the bars; flat when left out, and always for dots. */
  raised?: boolean
}

const {
  values,
  label,
  hue,
  pattern,
  dots = false,
  binWidth,
  binStart,
  raised = false,
} = defineProps<Props>()
</script>

<template>
  <!-- Rendered only when Astro renders a layer by itself (in MDX or .astro), for its Plot to read. -->
  <component
    is="rkui-plot-layer"
    :data-item="
      itemData({ kind: 'histogram', values, label, hue, pattern, dots, binWidth, binStart, raised })
    "
  />
</template>
