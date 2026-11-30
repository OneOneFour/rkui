<!--
  A small dot filled with one step of a colour scale, with the ink edge every toon mark has, for a
  list coloured by a scale. `empty` draws a ring with no fill (nothing to compare with yet) and
  `missing` a dashed ring (no data). It is too small to show a fill pattern: a key to patterned
  marks uses a ColorScale's ScaleSteps. With a `label` the dot is an image with that name; without
  one it is hidden from screen readers, so the text beside it must say what it shows. It needs no
  JavaScript. `class`, `style` and other attributes go on the `<span>`.

  @example
  <ScaleDot step="warm-2" label="Below normal" />
  <ScaleDot empty /> Not measured yet
-->
<script setup lang="ts">
import { computed } from 'vue'
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { stepFill, type Step } from '../../shared/steps'

interface Props {
  /** The scale step it is filled with, e.g. 'warm-2'; `hue`, or 'none', when left out. */
  step?: Step
  /** A palette hue or a hex code to fill it with, for a category; none when left out. */
  hue?: HueOrHex
  /** A ring with no fill, for nothing to compare with yet; filled when left out. */
  empty?: boolean
  /** A dashed ring with no fill, for no data; filled when left out. Wins over `empty`. */
  missing?: boolean
  /** The dot's accessible name; hidden from screen readers when left out. */
  label?: string
}

const { step, hue, empty, missing, label } = defineProps<Props>()

/** The dot's look: a ring, a dashed ring, or filled with its step or hue. */
const look = computed(() => {
  if (missing) return { class: 'rkui-plot-scale-dot--missing', vars: {} }
  if (empty) return { class: 'rkui-plot-scale-dot--empty', vars: {} }
  return stepFill(step, hue)
})
</script>

<template>
  <span
    :class="['rkui-plot-scale-dot', look.class]"
    :style="look.vars"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  ></span>
</template>
