<!--
  Forest-plot rows in HTML, so the text stays its true size at any width: each `ValueRow` in the
  slot is one row, in order, with its label at the start and its value as a dot on a whisker from
  `low` to `high`, all on one shared axis. A `reference` draws a line through every row. Under the
  rows, the axis's ends are labelled, and the reference where there is room. A `domain` must hold
  every row and the reference, or it stops with an error. Up to about twenty rows read well: split
  more into groups, or keep the ones that matter.

  It is a list, named by `label`: a screen reader reads each row's label, then its value and range,
  such as "3,369 g, from 2,850 to 3,900 g".
  It needs no JavaScript: in an Astro page it gets no `client:` directive. `class`, `style` and
  other attributes go on the outer div.

  @example
  <ValueRows label="Body mass by species" unit="g" :reference="4200">
    <ValueRow label="Adelie" :value="3706" :low="2850" :high="4775" />
    <ValueRow label="Gentoo" :value="5092" :low="3950" :high="6300" />
  </ValueRows>
-->
<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { hueVars, type HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { valueWriter } from '../../shared/cells'
import { isValue } from '../../shared/values'
import { trackAt, trackDomain, trackTicks } from '../../shared/track'
import TrackTicks from '../track/TrackTicks.vue'
import { readSlotRows } from './value-slot'

interface Props {
  /** What the rows show, as the list's accessible name. */
  label: string
  /** The range the axis shows, `[low, high]`; every row's range, rounded out to round numbers, when left out. */
  domain?: [number, number]
  /** A value to draw a line at through every row, such as 0 or an average, labelled to the axis's round steps; none when left out. */
  reference?: number
  /** A unit, such as 'g' or '°C', after the axis's high end, and each row's value and high end read out; none when left out. */
  unit?: string
  /** Options for `Intl.NumberFormat` for the axis's labels and the values read out, such as `{ maximumFractionDigits: 1 }`; as many decimals as the labels need, and up to three for the values, when left out. */
  format?: Intl.NumberFormatOptions
  /** The locale the values are written in, so the server and the browser agree; 'en' when left out. */
  locale?: string
  /** A palette hue or a hex code for every row; the first series colour when left out. */
  hue?: HueOrHex
}

const { label, domain, reference, unit, format, locale = 'en', hue } = defineProps<Props>()

const slots = useSlots()
// Read while rendering, as Vue asks of slots, not once in setup.
const items = computed(() => readSlotRows(slots.default?.() ?? []))
const axis = computed(() =>
  trackDomain(
    'ValueRows',
    [...items.value.flatMap((row) => [row.low, row.high]), reference ?? null],
    domain,
  ),
)
const ticks = computed(() => trackTicks(axis.value, reference, { unit, format, locale }))
const vars = computed(() => hueVars(hue, { fill: '--rkui-plot-hue' }))
const referenceVars = computed(() =>
  isValue(reference) ? { '--rkui-plot-track-at': `${trackAt(reference, axis.value)}%` } : undefined,
)
const rows = computed(() => {
  const write = valueWriter({ unit, format, locale }, '')
  const writeNumber = valueWriter({ format, locale }, '')
  return items.value.map((row) => {
    const low = trackAt(row.low, axis.value)
    const high = trackAt(row.high, axis.value)
    return {
      label: row.label,
      text: `${write(row.value)}, from ${writeNumber(row.low)} to ${write(row.high)}`,
      vars: hueVars(row.hue, { fill: '--rkui-plot-hue' }),
      whisker: {
        '--rkui-plot-track-at': `${(low + high) / 2}%`,
        '--rkui-plot-value-rows-span': `${high - low}%`,
      },
      dot: { '--rkui-plot-track-at': `${trackAt(row.value, axis.value)}%` },
    }
  })
})
</script>

<template>
  <div class="rkui-plot-value-rows" :style="vars">
    <ul class="rkui-plot-value-rows-list" :aria-label="label">
      <li v-for="(row, i) in rows" :key="i" :style="row.vars">
        <span class="rkui-plot-value-rows-label">{{ row.label }}</span>
        <span class="rkui-plot-track rkui-plot-value-rows-track">
          <span
            v-if="referenceVars"
            class="rkui-plot-value-rows-reference"
            :style="referenceVars"
          ></span>
          <span class="rkui-plot-track-mark rkui-plot-value-rows-whisker" :style="row.whisker"></span>
          <span class="rkui-plot-track-mark rkui-plot-value-rows-dot" :style="row.dot"></span>
          <span class="rkui-visually-hidden">{{ row.text }}</span>
        </span>
      </li>
    </ul>
    <span class="rkui-plot-value-rows-axis">
      <TrackTicks :ticks="ticks" />
    </span>
  </div>
</template>
