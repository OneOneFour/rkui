<!--
  A line the size of a word, for a sentence or a table cell: the values from left to right, in the
  hue over an ink casing, with no axes. It is 4em wide and 1em high, so it takes the size of the
  text round it, and its lowest and highest values touch its bottom and top; a single value, or
  values all the same, sit in its middle. A null leaves a gap. It is about 64 pixels wide, so a few
  hundred values at most read as a line: thin a longer series first, to monthly means, say.
  It is an `<svg>` named by `label` for screen readers, and needs no JavaScript: in an Astro page
  it gets no `client:` directive. `class`, `style` and other attributes go on the `<svg>`.

  @example
  <Sparkline :values="[3, 4, null, 6, 5, 8]" label="Sales by month, rising" hue="navy" dot />
-->
<script setup lang="ts">
import { computed } from 'vue'
import { hueVars, type HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { linePath } from '../../shared/paths'
import { linearScale } from '../../shared/scale'
import { extent, lastDefined } from '../../shared/values'

interface Props {
  /** The values, from left to right; null for one that is missing, which leaves a gap. */
  values: (number | null)[]
  /** What it shows, as its accessible name: a screen reader reads it in place of the line. */
  label: string
  /** A palette hue or a hex code; the first series colour when left out. */
  hue?: HueOrHex
  /** A dot on the last value; none when left out. */
  dot?: boolean
}

const { values, label, hue, dot } = defineProps<Props>()

/** The drawing's size, in px at a 16px font: 4em by 1em. */
const WIDTH = 64
const HEIGHT = 16
/** The room round the line, for its casing and the dot. */
const PAD = 3

const vars = computed(() => hueVars(hue, { fill: '--rkui-plot-hue' }))
const y = computed(() => linearScale(extent(values) ?? [0, 1], [HEIGHT - PAD, PAD]))
// One value sits in the middle, as linearScale puts a domain with no width.
const x = computed(() => linearScale([0, values.length - 1], [PAD, WIDTH - PAD]))
const path = computed(() => linePath(values, x.value, y.value))
const end = computed(() => {
  const k = lastDefined(values)
  return k < 0 ? undefined : { x: x.value(k), y: y.value(values[k] as number) }
})
</script>

<template>
  <svg
    class="rkui-plot-sparkline"
    :style="vars"
    :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
    role="img"
    :aria-label="label"
  >
    <path class="rkui-plot-sparkline-casing" :d="path" />
    <path class="rkui-plot-sparkline-line" :d="path" />
    <circle v-if="dot && end" class="rkui-plot-sparkline-dot" :cx="end.x" :cy="end.y" r="2.5" />
  </svg>
</template>
