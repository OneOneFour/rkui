<!--
  The key to a stepped colour scale: a row of swatches joined by ink gutters in an ink frame, with
  the value at each boundary under its gutter, or each step's label under it, and what the two ends
  mean. Each `ScaleStep` in the slot is one swatch, in order, and its label is the swatch's
  accessible name, read out whether or not it is printed. It needs no JavaScript: in an Astro page
  it gets no `client:` directive. `class`, `style` and other attributes go on the outer div.

  @example
  <ColorScale label="Rainfall" from="drier" to="wetter">
    <ScaleStep step="seq-1" label="under 2 mm" edge="2 mm" />
    <ScaleStep step="seq-5" label="2 to 5 mm" edge="5 mm" />
    <ScaleStep step="seq-9" label="over 5 mm" />
  </ColorScale>
-->
<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { useComponentId } from '@oneonefour/rkui/shared/component-id.ts'
import { patternClass, patternInk } from '@oneonefour/rkui/shared/patterns.ts'
import { stepFill } from '../../shared/steps'
import { readSlotSteps } from './scale-slot'

interface Props {
  /** The scale's name, shown above the swatches; none when left out. */
  label?: string
  /** What the low end means, shown under it, such as "drier"; none when left out. */
  from?: string
  /** What the high end means, shown under it, such as "wetter"; none when left out. */
  to?: string
  /** Prints each step's label under its swatch; only read out when left out. */
  labels?: boolean
}

const { label, from, to, labels } = defineProps<Props>()

const slots = useSlots()
// Read while rendering, as Vue asks of slots, not once in setup.
const steps = computed(() =>
  readSlotSteps(slots.default?.() ?? []).map((item) => {
    const fill = stepFill(item.step, item.hue)
    // A patterned swatch in a hue takes that hue's stripes, as its mark does.
    const ink = item.pattern && item.hue && !item.step ? patternInk(item.hue) : {}
    return { ...item, fill: { ...fill, vars: { ...fill.vars, ...ink } } }
  }),
)
/** The edge values, each under the gutter after its step. The last step's edge isn't shown. */
const edges = computed(() =>
  steps.value
    .slice(0, -1)
    .flatMap((step, i) =>
      step.edge
        ? [{ text: step.edge, note: step.edgeNote, vars: { '--rkui-plot-color-scale-at': i + 1 } }]
        : [],
    ),
)
const vars = computed(() => ({ '--rkui-plot-color-scale-steps': steps.value.length }))
const labelId = `${useComponentId('plot-color-scale')}-label`
</script>

<template>
  <div class="rkui-plot-color-scale" :style="vars">
    <span v-if="label" :id="labelId" class="rkui-plot-color-scale-label">{{ label }}</span>
    <!-- role="list": Safari reads a list with no bullets as no list. -->
    <ol
      class="rkui-plot-color-scale-steps"
      role="list"
      :aria-labelledby="label ? labelId : undefined"
    >
      <li v-for="(step, i) in steps" :key="i">
        <span
          :class="['rkui-plot-color-scale-swatch', step.fill.class, patternClass(step.pattern)]"
          :style="step.fill.vars"
          role="img"
          :aria-label="step.label"
        ></span>
      </li>
    </ol>
    <div v-if="edges.length" class="rkui-plot-color-scale-edges" aria-hidden="true">
      <span v-for="(edge, i) in edges" :key="i" :style="edge.vars">
        {{ edge.text }}<small v-if="edge.note">{{ edge.note }}</small>
      </span>
    </div>
    <div v-if="labels" class="rkui-plot-color-scale-labels" aria-hidden="true">
      <span v-for="(step, i) in steps" :key="i">{{ step.label }}</span>
    </div>
    <div v-if="from || to" class="rkui-plot-color-scale-ends">
      <span>{{ from }}</span>
      <span>{{ to }}</span>
    </div>
  </div>
</template>
