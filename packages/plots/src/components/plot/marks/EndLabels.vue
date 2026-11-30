<!--
  Part of `Plot`, which draws it: the layers' labels. On a wide plot each sits at its layer's end,
  spread so none collide (`placeEndLabels`), with a thin leader back to the end when it moved away
  from it. Column layers' labels, and on a narrow plot all of them, form a key above the plot
  instead (`keyLayout`), each after a swatch of its layer: a band's fill, a fan's outer step with
  its median if it has one, a column layer's or a histogram's block, an area's fill, a points
  layer's or a histogram of dots' dot, or a cased line. A patterned layer's block or fill carries its stripes, as its marks do. Labels of
  bands are quiet; the rest are bold. Every end label sits right of its layer's end: a plot with a
  series that runs to its end has a gutter there.

  In a Plot with `highlight`, a label of a layer that lights up (layer-lift.ts) lights with it: a key line's swatch rises
  onto a small hard shadow, a quiet label and a leader go to the text colour, and a focused one
  has the focus band round it (plot.css).
-->
<script setup lang="ts">
import { computed } from 'vue'
import { KEY_ROW, KEY_SWATCH, KEY_SWATCH_GAP, labelWidth } from '../../../shared/labels'
import { SHADOW_COPIES } from '../../../shared/shadow'
import { DOT_RADIUS, type Layer } from '../layer-items'
import { lights } from '../layer-lift'
import type { LayerKeyItem, LayerLabel } from '../plot-layout'

interface Props {
  /** The labels at the layers' ends, placed; none on a narrow plot. */
  labels: LayerLabel[]
  /** The key's labels, placed: the column layers', or every layer's on a narrow plot. */
  keyItems: LayerKeyItem[]
  /** Every layer, for each key item's swatch. */
  layers: Layer[]
  /** Each layer's colour, as its `--rkui-plot-hue`. */
  hues: Record<string, string>[]
  /** Each layer's `mask` for its stripes, from `patternMask()`; none for a layer with no pattern. */
  masks: (string | undefined)[]
  /** Whether the labels light with their layers (the Plot's `highlight`). */
  highlight: boolean
}

const { labels, keyItems, layers, hues, masks, highlight } = defineProps<Props>()

/** The height of a band's, a fan's or a column layer's swatch in the key. */
const SWATCH_HEIGHT = 10
/** The width of a column layer's block in the key, and how far its corners are rounded. */
const BLOCK_WIDTH = 12
const BLOCK_RADIUS = 2
/** How far a leader line starts past its series' end, clear of the line's casing and end dot. */
const LEADER_START = 5
/** How far a leader line stops before its label. */
const LEADER_END = 2
/** How far the focus band reaches past a label's text and swatch, in px. */
const BAND_PAD = 4

/** The focus band round a label: a rect from `left`, `width` px wide, round a row of the key. */
function band(left: number, width: number, y: number) {
  return {
    x: left - BAND_PAD,
    y: y - KEY_ROW / 2,
    width: width + 2 * BAND_PAD,
    height: KEY_ROW,
  }
}

/** The data attribute that names the layer an item lights with; none for one that doesn't. */
const lit = (layer: number) => (highlight && lights(layers[layer], layer) ? layer : undefined)
/** The class that raises a lit key line's swatch; none for one that doesn't light. */
const rise = (layer: number) => (lit(layer) === undefined ? undefined : 'rkui-plot-key-swatch')

/**
 * Each end label with its leader line, one straight segment from its series' end to the label,
 * coming in with its layer.
 */
const ends = computed(() =>
  labels.map((label) => {
    const away = label.anchor === 'start' ? 1 : -1
    const leader = {
      x1: label.fromX + away * LEADER_START,
      y1: label.fromY,
      x2: label.x - away * LEADER_END,
      y2: label.y,
    }
    const width = labelWidth(label.text, label.emphasis ? 'bold' : 'regular')
    const left = label.anchor === 'start' ? label.x : label.x - width
    return {
      ...label,
      line: leader,
      vars: { '--rkui-plot-order': label.layer },
      band: band(left, width, label.y),
    }
  }),
)

/** A swatch in the key, under the cased line that lines, whiskers and medians add. */
type Swatch = 'band' | 'fan' | 'area' | 'block' | 'dot' | 'none'

/** The swatch a layer has in the key. */
function swatchOf(layer: Layer): Swatch {
  if (layer.kind === 'band' || layer.kind === 'fan' || layer.kind === 'area') return layer.kind
  if (layer.kind === 'columns') return 'block'
  if (layer.kind === 'histogram') return layer.dots ? 'dot' : 'block'
  if (layer.kind === 'points') return 'dot'
  return 'none'
}

/** A swatch drawn as a rect: its class, and where it is. */
interface SwatchRect {
  class: string
  x: number
  y: number
  width: number
  height: number
  rx?: number
}

/**
 * A band's, a fan's or an area's swatch as a rect across the swatch's width, or a column layer's
 * block, narrower and rounded; none for a dot or a line. A patterned swatch's stripes and outline
 * are drawn over the same rect.
 */
function swatchRect(swatch: Swatch, item: LayerKeyItem): SwatchRect | undefined {
  const y = item.y - SWATCH_HEIGHT / 2
  const across = { x: item.x, y, width: KEY_SWATCH, height: SWATCH_HEIGHT }
  if (swatch === 'band') return { class: 'rkui-plot-band', ...across }
  if (swatch === 'fan') return { class: 'rkui-plot-fan-band', ...across }
  if (swatch === 'area') return { class: 'rkui-plot-area', ...across }
  if (swatch !== 'block') return undefined
  const x = item.x + (KEY_SWATCH - BLOCK_WIDTH) / 2
  return {
    class: 'rkui-plot-column',
    x,
    y,
    width: BLOCK_WIDTH,
    height: SWATCH_HEIGHT,
    rx: BLOCK_RADIUS,
  }
}

/**
 * Each key item with its swatch: a band's, a fan's or an area's step, a column layer's block or a
 * points layer's dot, and a cased line for a line, a whisker and a fan's median. It comes in with
 * its layer, and a column layer's or a histogram's with its marks, which all come in first.
 */
const keys = computed(() =>
  keyItems.map((item) => {
    const layer = layers[item.layer]
    const line = layer.kind === 'fan' ? Boolean(layer.median) : swatchOf(layer) === 'none'
    const order = layer.kind === 'columns' || layer.kind === 'histogram' ? 0 : item.layer
    const vars = { ...hues[item.layer], '--rkui-plot-order': order }
    const swatch = swatchOf(layer)
    const width = KEY_SWATCH + KEY_SWATCH_GAP + labelWidth(item.text)
    return {
      ...item,
      swatch,
      line,
      vars,
      mask: masks[item.layer],
      rect: swatchRect(swatch, item),
      band: band(item.x, width, item.y),
    }
  }),
)
</script>

<template>
  <g>
    <g
      v-for="item in keys"
      :key="item.layer"
      class="rkui-plot-in rkui-plot-in-fade rkui-plot-in-late"
      :style="item.vars"
      :data-rkui-plot-layer="lit(item.layer)"
    >
      <template v-if="lit(item.layer) !== undefined">
        <rect
          class="rkui-plot-focus-band"
          :x="item.band.x"
          :y="item.band.y"
          :width="item.band.width"
          :height="item.band.height"
          rx="4"
        />
        <!-- The swatch's shadow, shown while its layer is lit: of its rect, its dot, or its line. -->
        <template v-for="copy in SHADOW_COPIES" :key="copy">
          <rect
            v-if="item.rect"
            :class="[copy, 'rkui-plot-key-shadow']"
            :x="item.rect.x"
            :y="item.rect.y"
            :width="item.rect.width"
            :height="item.rect.height"
            :rx="item.rect.rx"
          />
          <circle
            v-else-if="item.swatch === 'dot'"
            :class="[copy, 'rkui-plot-key-shadow']"
            :cx="item.x + KEY_SWATCH / 2"
            :cy="item.y"
            :r="DOT_RADIUS"
          />
          <line
            v-else
            :class="[copy, 'rkui-plot-key-shadow rkui-plot-shadow--line']"
            :x1="item.x"
            :x2="item.x + KEY_SWATCH"
            :y1="item.y"
            :y2="item.y"
          />
        </template>
      </template>
      <rect
        v-if="item.rect"
        :class="[item.rect.class, rise(item.layer)]"
        :x="item.rect.x"
        :y="item.rect.y"
        :width="item.rect.width"
        :height="item.rect.height"
        :rx="item.rect.rx"
      />
      <template v-if="item.mask && item.rect">
        <rect
          :class="['rkui-pattern-overlay', rise(item.layer)]"
          :x="item.rect.x"
          :y="item.rect.y"
          :width="item.rect.width"
          :height="item.rect.height"
          :rx="item.rect.rx"
          :mask="item.mask"
        />
        <rect
          :class="['rkui-pattern-edge', rise(item.layer)]"
          :x="item.rect.x"
          :y="item.rect.y"
          :width="item.rect.width"
          :height="item.rect.height"
          :rx="item.rect.rx"
        />
      </template>
      <circle
        v-if="item.swatch === 'dot'"
        :class="['rkui-plot-point', rise(item.layer)]"
        :cx="item.x + KEY_SWATCH / 2"
        :cy="item.y"
        :r="DOT_RADIUS"
      />
      <template v-if="item.line">
        <line
          :class="['rkui-plot-casing', rise(item.layer)]"
          :x1="item.x"
          :x2="item.x + KEY_SWATCH"
          :y1="item.y"
          :y2="item.y"
        />
        <line
          :class="['rkui-plot-line', rise(item.layer)]"
          :x1="item.x"
          :x2="item.x + KEY_SWATCH"
          :y1="item.y"
          :y2="item.y"
        />
      </template>
      <text
        :class="['rkui-plot-label', { 'rkui-plot-label--quiet': item.swatch === 'band' }]"
        :x="item.x + KEY_SWATCH + KEY_SWATCH_GAP"
        :y="item.y"
        dominant-baseline="middle"
      >
        {{ item.text }}
      </text>
    </g>
    <template v-for="label in ends" :key="label.layer">
      <rect
        v-if="lit(label.layer) !== undefined"
        class="rkui-plot-focus-band"
        :x="label.band.x"
        :y="label.band.y"
        :width="label.band.width"
        :height="label.band.height"
        rx="4"
        :data-rkui-plot-layer="lit(label.layer)"
      />
      <line
        v-if="label.leader"
        class="rkui-plot-leader rkui-plot-in rkui-plot-in-fade rkui-plot-in-late"
        :x1="label.line.x1"
        :y1="label.line.y1"
        :x2="label.line.x2"
        :y2="label.line.y2"
        :style="label.vars"
        :data-rkui-plot-layer="lit(label.layer)"
      />
      <text
        :class="[
          'rkui-plot-label rkui-plot-in rkui-plot-in-fade rkui-plot-in-late',
          { 'rkui-plot-label--quiet': !label.emphasis },
        ]"
        :style="label.vars"
        :x="label.x"
        :y="label.y"
        :text-anchor="label.anchor"
        dominant-baseline="middle"
        :data-rkui-plot-layer="lit(label.layer)"
      >
        {{ label.text }}
      </text>
    </template>
  </g>
</template>
