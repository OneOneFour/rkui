<!--
  A pie chart, or with `hole` a donut: each `PieSlice` in the slot is one slice, in order,
  clockwise from 12 o'clock, its share of the pie its share of all the slices' values. Slices are
  flat fills with ink outlines between them and round the edge, on the hard shadow; a slice with
  a `pattern` carries stripes over its fill, and over its swatch in the key. Slices with no `hue`
  take the series colours in order. A slice of under about 0.3% is thinner than its outline even
  at the pie's edge, so it shows as the outline alone; its label and its line in the key still
  name it.

  `legend` says how the slices are named:
  - 'labels': each slice's label and value beside it, outside the pie, spread so none collide,
    with a short leader where one moved away from its slice. A run of slices too thin for a label
    each stacks its labels in one place, with one leader. In a column narrower than the labelled
    drawing (560px), the pie is drawn alone, with the key beside or under it, and so it is at
    every width when a label would have to be cut short to fit;
  - 'key': a list beside the pie, or under it in a narrow column, of each slice's swatch, label,
    value and share;
  - 'none': no names.

  The list is there whichever `legend` is chosen, hidden but read out where it isn't shown, as
  the pie's text alternative, named by `label`. The drawings are hidden from screen readers.

  With `highlight`, hovering a slice, its label or its line in the key moves the slice out of the pie, on the hard
  shadow, leaving its place empty, and lights its label and leader, or its line in the key, whose
  swatch pops; with 'none', a readout over the pie shows its name, value and share. Each line of
  the list is a stop for the Tab key, hidden or not, and focusing it does the same, with the focus
  band round the slice. All of this is CSS, for the first 24 slices (pie.css). Without
  `highlight`, none of it is drawn or written into the page, and the list has no tab stops.

  It needs no JavaScript: in an Astro page it gets no `client:` directive. The slices pop in,
  clockwise, the first time the pie is seen, in 0.6s at most, with the plots' entrance
  (`plot-enhance.js`, in the plots' `enhance.js`); reduced motion turns it off. `class`, `style`
  and other attributes go on the outer div. A Pie with no slices, a negative value or only zeros
  stops the build with a clear message.

  @example
  <Pie label="Palmer penguins by species" :hole="0.5">
    <PieSlice :value="146" label="Adelie" />
    <PieSlice :value="68" label="Chinstrap" pattern="hatch" />
    <PieSlice :value="119" label="Gentoo" />
  </Pie>
-->
<script setup lang="ts">
import { computed, useSlots } from 'vue'
import FillPatterns from '@oneonefour/rkui/components/pattern/FillPatterns.vue'
import { useComponentId } from '@oneonefour/rkui/shared/component-id.ts'
import { patternClass, patternMask } from '@oneonefour/rkui/shared/patterns.ts'
import { holeRadius, wedges } from '../../shared/pie'
import { seriesHues } from '../../shared/series-hues'
import { SHADOW_COPIES } from '../../shared/shadow'
import {
  drawPies,
  LEGENDS,
  LIT_SLICES,
  outward,
  RADIUS,
  sliceDetail,
  tipPlace,
  type Legend,
} from './pie-layout'
import { readSlotSlices } from './pie-slot'

interface Props {
  /** What the pie shows, as the accessible name of its list of slices. */
  label: string
  /** Makes it a donut: the hole's radius, as a share of the pie's (0.5) or a length in px or rem ('3rem'), at most 0.8 of the pie's; no hole when left out. */
  hole?: number | string
  /** How the slices are named: 'labels' beside each slice, a 'key' beside the pie, or 'none'; 'labels' when left out. */
  legend?: Legend
  /** The unit written after each value, such as 'TWh'; none when left out. */
  unit?: string
  /** The locale for the values and shares, so the server and the browser write the same; 'en' when left out. */
  locale?: string
  /** Lights a slice, and its label or key line, while either is hovered or focused; off when left out. */
  highlight?: boolean
}

const {
  label,
  hole,
  legend = 'labels',
  unit,
  locale = 'en',
  highlight = false,
} = defineProps<Props>()

const slots = useSlots()
// Read while rendering, as Vue asks of slots, not once in setup.
const slices = computed(() => readSlotSlices(slots.default?.() ?? []))
const pieWedges = computed(() => wedges(slices.value.map((slice) => slice.value)))
const hues = computed(() => seriesHues(slices.value))
const texts = computed(() =>
  slices.value.map((slice, i) => ({
    name: slice.label,
    detail: sliceDetail(slice.value, pieWedges.value[i].share, unit, locale),
  })),
)
/** The hole's radius in px; 0 for none. */
const inner = computed(() => holeRadius(hole, RADIUS))
/** The drawings, and the legend they are shown with, which is the key when labels were cut. */
const pie = computed(() => {
  if (!LEGENDS.includes(legend)) {
    throw new Error(`Pie: \`legend\` is 'labels', 'key' or 'none'; not ${JSON.stringify(legend)}.`)
  }
  return drawPies(legend, pieWedges.value, inner.value, texts.value)
})
const drawings = computed(() => pie.value.drawings)
/**
 * Each slice's colour, its place in the entrance and the way it pops out. The slices pop in
 * clockwise, each starting when a sweep from 12 o'clock over two staggers (plot-motion.css)
 * reaches its start.
 */
const vars = computed(() =>
  pieWedges.value.map((wedge, i) => {
    const order = {
      ...hues.value[i],
      '--rkui-plot-order': Math.round((wedge.start / Math.PI) * 100) / 100,
    }
    if (!highlight) return order
    const out = outward(wedge)
    return { ...order, '--rkui-plot-pie-out-x': out.x, '--rkui-plot-pie-out-y': out.y }
  }),
)
/**
 * Whether slice `i` lights up when hovered or focused: with `highlight`, one that is drawn, of the
 * first 24.
 */
const lights = (i: number) => highlight && i < LIT_SLICES && pieWedges.value[i].share > 0
/** The data attribute that names the slice a part lights with; none without `highlight`. */
const lit = (slice: number | string) => (highlight ? slice : undefined)
/** With 'none', where each slice's readout points in each drawing; none with the other legends. */
const tips = computed(() =>
  drawings.value.map((drawing) =>
    highlight && pie.value.legend === 'none'
      ? pieWedges.value.map((wedge) => tipPlace(drawing, wedge, inner.value))
      : [],
  ),
)
const patterned = computed(() => slices.value.some((slice) => slice.pattern))
const id = useComponentId('plot-pie')
</script>

<template>
  <div :class="['rkui-plot rkui-plot-pie', `rkui-plot-pie--${pie.legend}`]">
    <div
      v-for="(drawing, d) in drawings"
      :key="drawing.name"
      :class="['rkui-plot-pie-drawing', `rkui-plot-pie-drawing--${drawing.name}`]"
    >
      <svg
        class="rkui-plot-pie-svg"
        :width="drawing.width"
        :height="drawing.height"
        :viewBox="`0 0 ${drawing.width} ${drawing.height}`"
        :style="{ '--rkui-plot-pie-center': `${drawing.cx}px ${drawing.cy}px` }"
        aria-hidden="true"
      >
        <FillPatterns v-if="patterned" :id="id" :stage="drawing.name" />
        <template v-for="copy in SHADOW_COPIES" :key="copy">
          <template v-for="(path, i) in drawing.paths" :key="i">
            <path
              v-if="path"
              :class="[copy, 'rkui-plot-in rkui-plot-in-pop']"
              :style="vars[i]"
              :d="path"
              :data-rkui-plot-slice="lit(i)"
            />
          </template>
        </template>
        <template v-for="(path, i) in drawing.paths" :key="i">
          <g
            v-if="path"
            class="rkui-plot-in rkui-plot-in-pop"
            :style="vars[i]"
            :data-rkui-plot-slice="lit(i)"
          >
            <path class="rkui-plot-pie-slice" :d="path" />
            <template v-if="slices[i].pattern">
              <path
                class="rkui-pattern-overlay"
                :d="path"
                :mask="patternMask(id, drawing.name, slices[i].pattern!)"
              />
              <path class="rkui-pattern-edge" :d="path" />
            </template>
          </g>
        </template>
        <!-- Each slice's raised copy, over the pie and under the labels, shown while it is lit. -->
        <template v-for="(path, i) in drawing.paths" :key="i">
          <g v-if="lights(i)" class="rkui-plot-pie-pop" :style="vars[i]" :data-rkui-plot-slice="i">
            <path class="rkui-plot-pie-focus" :d="path" />
            <path v-for="copy in SHADOW_COPIES" :key="copy" :class="copy" :d="path" />
            <path class="rkui-plot-pie-slice" :d="path" />
            <template v-if="slices[i].pattern">
              <path
                class="rkui-pattern-overlay"
                :d="path"
                :mask="patternMask(id, drawing.name, slices[i].pattern!)"
              />
              <path class="rkui-pattern-edge" :d="path" />
            </template>
          </g>
        </template>
        <g
          v-for="(group, g) in drawing.labels"
          :key="g"
          class="rkui-plot-in rkui-plot-in-fade rkui-plot-in-late"
          :style="vars[group.lines[0].slice]"
        >
          <polyline
            v-if="group.leader"
            class="rkui-plot-leader"
            :points="group.leader.map((point) => point.join(' ')).join(' ')"
            :data-rkui-plot-slice="lit(group.lines.map((line) => line.slice).join(' '))"
          />
          <!-- The tspan sets its own baseline too, as Safari doesn't hand the text's on to it. -->
          <text
            v-for="line in group.lines"
            :key="line.slice"
            class="rkui-plot-label"
            :x="group.x"
            :y="line.y"
            :text-anchor="group.anchor"
            dominant-baseline="middle"
            :style="hues[line.slice]"
            :data-rkui-plot-slice="lit(line.slice)"
          >
            {{ line.name }}
            <tspan class="rkui-plot-label--quiet" dominant-baseline="middle">
              {{ line.detail }}
            </tspan>
          </text>
        </g>
      </svg>
      <template v-for="(tip, i) in tips[d]" :key="i">
        <span
          v-if="lights(i)"
          :class="['rkui-tooltip rkui-plot-pie-tip', `rkui-plot-pie-tip--${tip.opens}`]"
          :style="{ left: `${tip.left}%`, top: `${tip.top}%` }"
          :data-rkui-plot-slice="i"
        >
          <span class="rkui-tooltip-bubble" aria-hidden="true"
            ><strong>{{ slices[i].label }}</strong> {{ texts[i].detail }}</span
          >
        </span>
      </template>
    </div>
    <!-- role="list": Safari reads a list with no bullets as no list. -->
    <ul
      :class="['rkui-plot-pie-key', { 'rkui-visually-hidden': legend === 'none' }]"
      role="list"
      :aria-label="label"
    >
      <li
        v-for="(slice, i) in slices"
        :key="i"
        :style="hues[i]"
        :data-rkui-plot-slice="lit(i)"
        :tabindex="lights(i) ? 0 : undefined"
      >
        <span
          :class="['rkui-plot-pie-swatch rkui-plot-fill-hue', patternClass(slice.pattern)]"
        ></span>
        <span class="rkui-plot-pie-key-name">{{ slice.label }}</span>
        {{ ' ' }}
        <span class="rkui-plot-pie-key-detail">{{ texts[i].detail }}</span>
      </li>
    </ul>
  </div>
</template>
