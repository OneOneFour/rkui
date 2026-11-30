<!--
  A grid of cells in one ink frame on the hard shadow, such as a coarse map or a calendar: the
  cells fill each row of `columns` in turn, each filled with the step of a colour scale that its
  value falls in, with no gutters. A cell may print a short label, and one with a title pops when
  it is hovered and shows its title and value in a tooltip. Its key is a ColorScale written with
  the same steps and edges.

  When any cell has a label or a title, screen readers read the grid as a list of its cells, each
  as its title (or label) and value; otherwise it is one image, named by `label`. It needs no
  hydration: in an Astro page it gets no `client:` directive. `class`, `style` and other
  attributes go on the outer element: a `<ul>` of `<li>` cells when it is a list, or a `<div>` of
  `<span>` cells when it is one image.

  @example
  <CellGrid
    label="Rain in March, in mm"
    :columns="7"
    :cells="[null, { value: 3, label: '1', title: '1 March' }, { value: null, label: '2' }]"
    :edges="[2, 5, 10]"
    unit="mm"
  />
-->
<script setup lang="ts">
import { computed } from 'vue'
import { binSteps, stepFor, tipSide, valueWriter, type GridCell } from '../../shared/cells'

interface Props {
  /** The grid's accessible name: what it shows. */
  label: string
  /** The cells, in reading order, filling each row before the next; null for a gap with no cell. */
  cells: (GridCell | null)[]
  /** How many cells make a row. */
  columns: number
  /**
   * The values at the boundaries between the scale's steps, lowest first: up to 8 on the
   * sequential scale, and on the diverging one as many as give up to 5 steps on each side of
   * `center`. A value on an edge takes the step above it.
   */
  edges: number[]
  /**
   * The colour scale: sequential for magnitudes, diverging for anomalies; 'sequential' when left
   * out.
   */
  scale?: 'sequential' | 'diverging'
  /**
   * The value the diverging scale is centred on, with cold steps below it and warm above. The bin
   * it falls inside is `mid`; when it is an edge there is no `mid`, and a value exactly on it is
   * warm-1. The sequential scale ignores it; 0 when left out.
   */
  center?: number
  /** A unit, such as '°C', written after each value; none when left out. */
  unit?: string
  /** The locale values are written in, so the server and the browser agree; 'en' when left out. */
  locale?: string
  /** `Intl.NumberFormat` options, such as `{ signDisplay: 'exceptZero' }`; none when left out. */
  format?: Intl.NumberFormatOptions
  /** The cells' largest width and height, a CSS length; 2.5rem when left out. */
  size?: string
  /** What a cell with no value says, read out and in its tooltip; 'no value' when left out. */
  noValue?: string
}

const {
  label,
  cells,
  columns,
  edges,
  scale = 'sequential',
  center = 0,
  unit,
  locale = 'en',
  format,
  size,
  noValue = 'no value',
} = defineProps<Props>()

const steps = computed(() => binSteps(scale, edges, center))

/** Whether any cell has a label or title, so the grid is read as a list of its cells. */
const listed = computed(() => cells.some((cell) => cell?.label || cell?.title))

/** The grid's and each cell's element: a list of its cells, or one image of plain cells. */
const tags = computed(() =>
  listed.value ? { grid: 'ul', cell: 'li' } : { grid: 'div', cell: 'span' },
)

/** Writes a cell's value as text. */
const writeValue = computed(() => valueWriter({ unit, locale, format }, noValue))

/** Which way the tooltips open in each column. */
const sides = computed(() => Array.from({ length: columns }, (_, c) => tipSide(c, columns)))

/**
 * The classes for the frame's corners that cell `i` sits in, which round the cell there so it
 * doesn't show past the frame's rounded edge: none for most cells.
 */
function corners(i: number): string[] {
  const top = i < columns
  const bottom = i >= Math.floor((cells.length - 1) / columns) * columns
  const start = i % columns === 0
  const end = i % columns === columns - 1
  return [
    top && start && 'top-start',
    top && end && 'top-end',
    bottom && start && 'bottom-start',
    bottom && end && 'bottom-end',
  ]
    .filter((corner) => corner)
    .map((corner) => `rkui-plot-cell-grid-${corner}`)
}

/** Each cell's fill, corners and text, or null for a gap. */
const items = computed(() =>
  cells.map((cell, i) => {
    if (!cell) return null
    const value = writeValue.value(cell.value)
    return {
      fill: `rkui-plot-fill-${stepFor(cell.value, edges, steps.value)}`,
      corners: corners(i),
      side: cell.title ? sides.value[i % columns] : undefined,
      label: cell.label,
      title: cell.title,
      value,
      spoken: [cell.title ?? cell.label, value].filter(Boolean).join(': '),
    }
  }),
)

const vars = computed(() => ({
  '--rkui-plot-cell-grid-columns': columns,
  ...(size && { '--rkui-plot-cell-grid-size': size }),
}))
</script>

<template>
  <component
    :is="tags.grid"
    class="rkui-plot-cell-grid"
    :role="listed ? 'list' : 'img'"
    :aria-label="label"
    :style="vars"
  >
    <template v-for="(item, i) in items" :key="i">
      <component :is="tags.cell" v-if="!item" aria-hidden="true"></component>
      <component
        :is="tags.cell"
        v-else
        :class="[
          item.fill,
          item.corners,
          item.title && 'rkui-plot-pop rkui-tooltip',
          item.side && `rkui-plot-pop--${item.side}`,
        ]"
      >
        <span v-if="item.label" class="rkui-plot-cell-grid-label" aria-hidden="true">{{
          item.label
        }}</span>
        <span v-if="listed" class="rkui-visually-hidden">{{ item.spoken }}</span>
        <span v-if="item.title" class="rkui-tooltip-bubble" aria-hidden="true"
          ><strong>{{ item.value }}</strong> {{ item.title }}</span
        >
      </component>
    </template>
  </component>
</template>
