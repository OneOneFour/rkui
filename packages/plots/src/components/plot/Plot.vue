<!--
  A plot of values along an x axis: the axes, and each layer in its slot drawn in order, so write
  background bands first. The layers are `PlotLine`, `PlotBand`, `PlotFan`, `PlotWhisker`,
  `PlotMarker`, `PlotColumns`, `PlotArea`, `PlotPoints` and `PlotHistogram`, and they share one x
  axis. Most hold one value per x step, from step 0. Column layers sit side by side at each step,
  or on one another with `stacked`; area layers each fill from 0, or sit on one another up from 0
  with `stacked`, so stacked areas take no values below 0. With `stacked="stream"` the areas form
  a streamgraph round a moving centre, and the y axis has no ticks, so a streamgraph holds only
  PlotAreas and PlotMarkers, and no PlotNotes. `PlotPoints` have x values of their own, and
  `PlotHistogram`s count their values into bins they share, each bin between two x values; they
  sit on the same axis as the steps, so a histogram can have a PlotLine curve over it, or points a
  PlotLine through them. The slot holds nothing else, and at least one layer; a Plot stops the
  build with a clear message otherwise.

  The x axis is numbers (`x-start`, `x-step`, step i being `x-start + i × x-step`), dates from
  `start`, a day, month or year apart (`interval`), or names (`x-names`), one under every step, cut
  short to fit. On a number axis, every other x is a number on it: a PlotPoints' `x`, a
  PlotHistogram's values, a PlotMarker's and a PlotNote's `x`. The axis runs over every layer
  together, and with PlotPoints or a PlotHistogram its ticks are round numbers; with points, it is
  rounded out to them. On a date or names axis, a PlotMarker's and a PlotNote's `x` is a step's
  index, from 0, and there are no numbers for PlotPoints or a PlotHistogram: a Plot with either and
  `start` or `x-names` stops the build with a clear message. So does one with more or fewer names
  than steps, or whose names don't fit even cut short to three letters.

  `PlotNote`s in the slot are small cards over the plot, each with a short leader to its step and
  value, kept apart from one another (plot-notes.ts).

  Labelled layers are named at their ends, spread so none collide, with leader lines; a label
  longer than about 30% of the plot's width is cut short. In a Plot with columns, those labels
  start past the bars of their step. Column layers are named in a key above the plot instead, at
  every size, and above a narrow plot every layer is. The key has up to three rows: about six
  labels of ten letters, or more if shorter. A Plot whose labels need more stops the build with a
  clear message.

  `legend="key"` names every layer in the key above the plot instead, at every size, with no end
  labels, and `legend="none"` names none, for a page that labels its own plot.

  With `highlight`, the key lights its layers, with no JavaScript (layer-lift.ts, plot.css).
  Hovering a layer's line in the key, its end label or its marks lights the layer: a PlotLine,
  PlotArea, PlotColumns, PlotPoints or PlotHistogram rises out of the plot onto the hover shadow,
  a line thicker, over the other layers, which stay as they are; its key line's swatch rises onto
  a small shadow, and a quiet label and a leader go to the text colour. Each named layer is also a
  line of a list out of sight, one tab stop each, so focusing it does the same, with the focus band
  round its key line or end label. Of the first 16 layers, those with a label light up. A lit
  layer's raised copy is drawn into the page with its marks, so a layer of many points is on the
  page twice. Under reduced motion it doesn't rise, but still stands on the hover shadow. Without
  `highlight`, none of this is drawn or written into the page.

  Layers with no `hue` take the series colours in order. PlotColumns and PlotArea take a
  `pattern`, stripes over their fill and their swatch in the key (FillPatterns). The y axis has
  the `unit` on its top tick. `x-label` titles the x axis under its tick labels, and `y-label` the
  y axis along the top left, above the top tick; each takes a row from the plot area, and joins
  the plot's accessible name.

  The page's HTML holds the plot drawn at three sizes, and a container query shows the one that
  fits its column (under 560px, to 900px, wider), so it needs no JavaScript: in an Astro page it
  gets no `client:` directive. Each drawing is an `<svg>` named by `label` for screen readers.
  `class`, `style` and other attributes go on the outer div.

  A Plot with a `PlotReadout` in its slot, after its layers, is the exception: its readout runs in
  the browser, so in an Astro page it needs `client:visible`. Once it starts, it draws the plot at
  its column's width, in place of the three drawings, and again when the column changes. Without
  JavaScript it is drawn as any Plot is, with the readout's words for its `start` step under it.
  As an island its layers' data is also written into the page, for it to read when it starts.
  The readout is a slider over the steps, moved by keys, pointer and touch, with a rule, a dot on
  each PlotLine and a tooltip of the step's words. In a Plot with PlotHistograms it stops at each
  bin instead, and a PlotLine's dot is its value at the bin's middle, between two steps; a Plot of
  only PlotPoints has no steps to read out. PlotNotes' cards sit over it: a pointer over a
  card is the card's, and the slider has the rest of the plot.

  Motion, which reduced motion turns off:
  - the entrance: the marks come in, layer by layer, the first time the plot is seen, in 0.6s at
    most. It is CSS started by `plot-enhance.js` (in the plots' `enhance.js`), so a static Plot
    with no `client:` directive comes in too (plot-motion.css);
  - a change of data: in a widget, where the Plot runs in Vue, the marks move from the old values
    to the new over --rkui-duration-slide (use-tween.ts). Only data of the same length moves; a
    change in the number of steps or points, in the layers, in `stacked`, or in the order of a
    streamgraph's areas jumps. The readout reads the new data at once.

  From MDX or .astro, each layer's data is written into the slot's HTML for the Plot to read while
  the page is built; it doesn't reach the page, but each drawing writes every value into its paths.
  That is fine for a few thousand values. With many more, thin them first, to one value per pixel
  or so of the widest drawing (960px).

  @example
  <Plot label="Daily high, Central Park" unit="°C" start="2025-01-01" interval="day">
    <PlotFan :bands="[[p10, p90], [p25, p75]]" :median="p50" label="1991–2020" />
    <PlotLine :values="recent" label="2025" />
    <PlotMarker :x="180" label="30 June" />
  </Plot>
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useSlots, useTemplateRef } from 'vue'
import FillPatterns from '@oneonefour/rkui/components/pattern/FillPatterns.vue'
import { useComponentId } from '@oneonefour/rkui/shared/component-id.ts'
import { patternMask } from '@oneonefour/rkui/shared/patterns.ts'
import { seriesHues } from '../../shared/series-hues'
import { namesAxis, numberAxis, type XAxis } from '../../shared/x-axis'
import { lights, rises } from './layer-lift'
import { readPlotSlot } from './layer-slot'
import { drawPlot, measuredSize, SIZES, type Legend } from './plot-layout'
import { checkNote, noteSides, placeNotes } from './plot-notes'
import { useTween } from './use-tween'
import AxisTitles from './marks/AxisTitles.vue'
import ColumnShadows from './marks/ColumnShadows.vue'
import EndLabels from './marks/EndLabels.vue'
import LayerLift from './marks/LayerLift.vue'
import LayerMarks from './marks/LayerMarks.vue'
import NoteCards from './marks/NoteCards.vue'
import NoteLeaders from './marks/NoteLeaders.vue'
import Readout from './marks/Readout.vue'
import StepAxis from './marks/StepAxis.vue'
import ValueAxis from './marks/ValueAxis.vue'

interface Props {
  /** What the plot shows, as its accessible name: a screen reader reads it in place of the drawing. */
  label: string
  /** The unit of the y axis, written after its top tick, such as '°C' or 'ppm'; none when left out. */
  unit?: string
  /** Options for `Intl.NumberFormat` for the y tick labels, such as `{ signDisplay: 'exceptZero' }`; as many decimals as the ticks need when left out. */
  format?: Intl.NumberFormatOptions
  /** The least range the y axis shows, `[low, high]`, such as `[0, 100]`; it widens to every value and out to round ticks. The values' range when left out. */
  yDomain?: [number, number]
  /** The date of the first x step, written as 2025-01-01, for an x axis of dates; numbers when left out. */
  start?: string
  /** How far apart the x steps of a date axis are: 'day', 'month' or 'year'; 'day' when left out. */
  interval?: 'day' | 'month' | 'year'
  /** The number at the first x step, for an x axis of numbers, on which every other x is a number too; 0 when left out. */
  xStart?: number
  /** How far apart the x steps of a number axis are; 1 when left out. */
  xStep?: number
  /** A name for each x step, from the first, written under it and cut short to fit, for an x axis of names such as places: as many as the longest layer has values. Not for PlotPoints or PlotHistograms. Numbers when left out, and `start` wins over it. */
  xNames?: string[]
  /** Stacks the column and area layers on one another at each step, in order up from 0 (columns' negative values down from it; areas take none, and an area's null stacks as 0), rather than side by side; 'stream' stacks the areas as a streamgraph, round a moving centre, with no y ticks. Side by side, each area from 0, when left out. */
  stacked?: boolean | 'stream'
  /** The locale for the tick labels, so the server and the browser write the same; 'en' when left out. */
  locale?: string
  /** The x axis's title, under its tick labels, such as 'Year'; none when left out. */
  xLabel?: string
  /** The y axis's title, along the top left above the top tick, such as 'Generation, TWh'; none when left out. A `unit` still follows the top tick. */
  yLabel?: string
  /** How the layers are named: 'labels', at their ends, in a key above a narrow plot and for column layers; 'key', every layer in a key above the plot at every size; 'none', neither, for a page that names them itself. 'labels' when left out. */
  legend?: Legend
  /** Lights a series, and its key line or end label, while either is hovered or focused; off when left out. */
  highlight?: boolean
}

const {
  label,
  unit,
  format,
  yDomain,
  start,
  interval = 'day',
  xStart = 0,
  xStep = 1,
  xNames,
  stacked = false,
  locale = 'en',
  xLabel,
  yLabel,
  legend = 'labels',
  highlight = false,
} = defineProps<Props>()

const xAxis = computed<XAxis>(() => {
  if (start) return { kind: 'date', start, interval }
  if (xNames) return namesAxis(xNames)
  return numberAxis(xStart, xStep)
})
const slots = useSlots()
// Read while rendering, as Vue asks of slots, not once in setup.
const slot = computed(() => readPlotSlot(slots.default?.() ?? [], locale, xAxis.value))
const slotLayers = computed(() => slot.value.layers)
const readout = computed(() => slot.value.readout)
const notes = computed(() => slot.value.notes)
const root = useTemplateRef('root')
/** The column's width, measured in the browser for a Plot with a PlotReadout, as it changes. */
const column = ref<number>()
const sizes = computed(() => (column.value === undefined ? SIZES : [measuredSize(column.value)]))
/** The layers and their drawings, as they settle: the readout reads these, not a frame between. */
const target = computed(() => ({
  layers: slotLayers.value,
  drawings: sizes.value.map((size) =>
    drawPlot(size, slotLayers.value, {
      x: xAxis.value,
      yDomain,
      yText: { unit, format, locale },
      stacked,
      xLabel,
      yLabel,
      legend,
    }),
  ),
}))
// In a widget, a change of data moves the marks from the old drawings to the new ones.
const shown = useTween(target)
let observer: ResizeObserver | undefined
onMounted(() => {
  if (!readout.value || !root.value) return
  observer = new ResizeObserver(([entry]) => {
    // A Plot mounted hidden is 0 wide: it keeps its three drawings until it shows. It redraws on
    // the next frame, as changing its size while the observer reports would report it again.
    const width = Math.floor(entry.contentRect.width)
    if (width > 0) requestAnimationFrame(() => (column.value = width))
  })
  observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())
const layers = computed(() => shown.value.layers)
const drawings = computed(() => shown.value.drawings)
// Bands and markers have no colour of their own.
const hues = computed(() =>
  seriesHues(
    layers.value.map((layer) => (layer.kind === 'band' || layer.kind === 'marker' ? null : layer)),
  ),
)
/** The accessible name: the label, and the axes' titles, which the drawing's text can't give. */
const name = computed(() => {
  const titles = [xLabel && `x axis: ${xLabel}`, yLabel && `y axis: ${yLabel}`].filter(Boolean)
  return titles.length ? `${label} (${titles.join('; ')})` : label
})
/**
 * Each drawing's notes, placed; they move with the marks while the data changes. Each is checked,
 * and its card's side chosen, in the drawings the data settles at, as a note's new value may lie
 * outside the axes between.
 */
const placedNotes = computed(() => {
  const sides = target.value.drawings.map((drawing) => {
    for (const note of notes.value) checkNote(note, drawing, xAxis.value)
    return noteSides(notes.value, drawing)
  })
  return drawings.value.map((drawing, d) => placeNotes(notes.value, drawing, sides[d]))
})
const id = useComponentId('plot')
/** Each drawing's mask for each patterned layer's stripes, by the layer's index; none for the rest. */
const masks = computed(() =>
  drawings.value.map((drawing) =>
    layers.value.map((layer) =>
      (layer.kind === 'columns' || layer.kind === 'area' || layer.kind === 'histogram') &&
      layer.pattern
        ? patternMask(id, drawing.name, layer.pattern)
        : undefined,
    ),
  ),
)
const patterned = computed(() => masks.value.some((each) => each.some(Boolean)))
/**
 * The layers named in the key or at their ends that light up, each a line of the key's list, in
 * order; every drawing names the same ones.
 */
const keyLines = computed(() => {
  const named = drawings.value[0]
  const shown = new Set([...named.key, ...named.labels].map((item) => item.layer))
  return layers.value.flatMap((layer, i) =>
    highlight && shown.has(i) && lights(layer, i) ? [{ layer: i, text: layer.label }] : [],
  )
})
/** The first layer with bars, before which every raised bar's shadow is drawn; -1 for none. */
const firstColumns = computed(() =>
  layers.value.findIndex(
    (layer) => layer.kind === 'columns' || (layer.kind === 'histogram' && !layer.dots),
  ),
)
/**
 * Each drawing's bars of the `raised` layers, which cast the hard shadow, by the layer's index;
 * none for the rest, and an empty list when no layer is raised.
 */
const raisedBars = computed(() => {
  const raised = layers.value.map(
    (layer) => (layer.kind === 'columns' || layer.kind === 'histogram') && Boolean(layer.raised),
  )
  if (!raised.some(Boolean)) return []
  return drawings.value.map((drawing) => drawing.bars.map((bars, i) => (raised[i] ? bars : [])))
})
/** Each drawing's zero line, in px down, which its bars grow from as they come in; none without. */
const bases = computed(() =>
  drawings.value.map((drawing) =>
    firstColumns.value < 0 ? undefined : { '--rkui-plot-base': `${drawing.y(0)}px` },
  ),
)
</script>

<template>
  <div ref="root" class="rkui-plot">
    <div
      v-for="(drawing, d) in drawings"
      :key="drawing.name"
      :class="['rkui-plot-stage', `rkui-plot-stage--${drawing.name}`]"
    >
      <svg
        class="rkui-plot-svg"
        :width="drawing.width"
        :height="drawing.height"
        :viewBox="`0 0 ${drawing.width} ${drawing.height}`"
        :style="bases[d]"
        role="img"
        :aria-label="name"
      >
        <ValueAxis :ticks="drawing.yTicks" :plot="drawing.plot" />
        <StepAxis :ticks="drawing.xTicks" :plot="drawing.plot" />
        <g
          v-for="(layer, i) in layers"
          :key="i"
          :style="hues[i]"
          :data-rkui-plot-layer="highlight && lights(layer, i) ? i : undefined"
        >
          <ColumnShadows
            v-if="i === firstColumns && drawing.barShadows && raisedBars.length"
            :bars="raisedBars[d]"
            :hues="hues"
          />
          <LayerMarks
            :layer="layer"
            :index="i"
            :drawing="drawing"
            :mask="masks[d][i]"
            :clip-id="`${id}-${drawing.name}-drop-${i}`"
          />
        </g>
        <!-- With highlight, each lit layer's raised copy, over every layer and under the labels. -->
        <template v-if="highlight">
          <template v-for="(layer, i) in layers" :key="i">
            <LayerLift
              v-if="rises(layer, i)"
              :layer="layer"
              :index="i"
              :drawing="drawing"
              :mask="masks[d][i]"
              :clip-id="`${id}-${drawing.name}-lift-${i}`"
              :style="hues[i]"
            />
          </template>
        </template>
        <EndLabels
          :highlight="highlight"
          :labels="drawing.labels"
          :key-items="drawing.key"
          :layers="layers"
          :hues="hues"
          :masks="masks[d]"
        />
        <NoteLeaders v-if="notes.length" :notes="placedNotes[d]" />
        <AxisTitles v-if="drawing.titles.x || drawing.titles.y" :titles="drawing.titles" />
        <!-- Last, so the layers keep their places in the entrance's stagger (plot-motion.css). -->
        <FillPatterns v-if="patterned" :id="id" :stage="drawing.name" />
      </svg>
      <Readout
        v-if="readout"
        :readout="readout"
        :drawing="target.drawings[d]"
        :layers="target.layers"
        :hues="hues"
        :axis="xAxis"
      />
      <NoteCards v-if="notes.length" :notes="placedNotes[d]" :drawing="drawing" />
    </div>
    <!-- The key's lines as tab stops, each lighting its layer; role="list": Safari reads a list
    with no bullets as no list. -->
    <ul v-if="keyLines.length" class="rkui-visually-hidden" role="list" :aria-label="label">
      <li
        v-for="line in keyLines"
        :key="line.layer"
        :data-rkui-plot-layer="line.layer"
        tabindex="0"
      >
        {{ line.text }}
      </li>
    </ul>
  </div>
</template>
