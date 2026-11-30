<!--
  A heatmap: a matrix of cells, one row for each row label and one column for each column label,
  each filled with the step of a colour scale that its value falls in. The cells sit side by side,
  joined by ink gutters in one ink frame on the hard shadow. Its key is a ColorScale written with
  the same steps and edges.

  Screen readers read it as a table: each cell's value, with its row and column labels as its
  headers. Hovering a cell, or focusing it, pops a raised copy of it and shows its value in a
  tooltip. The cells are one tab stop, and heatmap-enhance.js moves between them with the arrow
  keys; without the script only the first cell can be focused. The script also keeps it invisible
  until it is first seen, then pops its cells in, in blocks, in a ripple from the first cell. It
  needs no hydration: in an Astro page it gets no `client:` directive. `class`, `style` and other
  attributes go on the outer div.

  A row shorter than the column labels is filled out with cells with no value. No rows or
  columns, a row label count that isn't the row count, or a row longer than the column labels
  stops the build with a clear message.

  @example
  <Heatmap
    label="Rainfall by month, in mm"
    :values="[[12, 30, null], [8, 41, 22]]"
    :row-labels="[2024, 2025]"
    :column-labels="['Jan', 'Feb', 'Mar']"
    :edges="[10, 20, 40]"
    unit="mm"
  />
-->
<script setup lang="ts">
import { computed } from 'vue'
import { binSteps, stepFor, tipSide, valueWriter } from '../../shared/cells'

interface Props {
  /** The heatmap's accessible name: what it shows. */
  label: string
  /**
   * The values, one array per row, in column order; null where there is no value. A short row
   * ends in cells with no value.
   */
  values: (number | null)[][]
  /** A label for each row, at its start, read out with each of its cells. */
  rowLabels: (string | number)[]
  /** A label for each column, above it, read out with each of its cells. */
  columnLabels: (string | number)[]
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
  /** Shows every nth row label, from the first; the rest are still read out. 1 when left out. */
  rowLabelEvery?: number
  /** Shows every nth column label, from the first; the rest are still read out. 1 when left out. */
  columnLabelEvery?: number
  /** The cells' height, a CSS length; 1rem when left out. */
  size?: string
  /** What a cell with no value says, read out and in its tooltip; 'no value' when left out. */
  noValue?: string
}

const {
  label,
  values,
  rowLabels,
  columnLabels,
  edges,
  scale = 'sequential',
  center = 0,
  unit,
  locale = 'en',
  format,
  rowLabelEvery = 1,
  columnLabelEvery = 1,
  size,
  noValue = 'no value',
} = defineProps<Props>()

/** The most blocks a heatmap is split into, so its entrance stays light. */
const MOST_BLOCKS = 160

const steps = computed(() => binSteps(scale, edges, center))

/** Writes a cell's value as text. */
const writeValue = computed(() => valueWriter({ unit, locale, format }, noValue))

/** The column labels, each marked hidden or shown, and which way its cells' tooltips open. */
const columns = computed(() =>
  columnLabels.map((column, c) => ({
    text: String(column),
    hidden: c % columnLabelEvery > 0,
    side: tipSide(c, columnLabels.length),
  })),
)

/**
 * Stops the build with a clear message when the values don't fit the labels: no rows or columns,
 * a row label count that isn't the row count, or a row longer than the column labels.
 */
function checkShape() {
  if (values.length === 0 || columnLabels.length === 0) {
    throw new Error(
      `A heatmap needs at least one row and one column; "${label}" has ${values.length} rows ` +
        `and ${columnLabels.length} column labels.`,
    )
  }
  if (rowLabels.length !== values.length) {
    throw new Error(
      `A heatmap needs one row label for each row; "${label}" has ${values.length} rows ` +
        `and ${rowLabels.length} row labels.`,
    )
  }
  const long = values.findIndex((row) => row.length > columnLabels.length)
  if (long >= 0) {
    throw new Error(
      `Row "${rowLabels[long]}" of "${label}" has ${values[long].length} values, but there are ` +
        `only ${columnLabels.length} column labels.`,
    )
  }
}

/** How many columns each block of a row's cells spans: as few as keep it to MOST_BLOCKS blocks. */
const span = computed(() => {
  const count = columnLabels.length
  const perRow = Math.max(1, Math.floor(MOST_BLOCKS / values.length))
  return Math.ceil(count / Math.min(count, perRow))
})

/**
 * Each row's label and blocks of cells: a cell's fill, its value as text and its name for the
 * tooltip. A block's step is when it comes in, counted from the first cell: its row plus its
 * first column.
 */
const rows = computed(() => {
  checkShape()
  return values.map((row, r) => {
    const name = String(rowLabels[r])
    const cells = columns.value.map((column, c) => ({
      fill: `rkui-plot-fill-${stepFor(row[c], edges, steps.value)}`,
      side: column.side,
      value: writeValue.value(row[c]),
      name: `${name} ${column.text}`,
      first: r === 0 && c === 0,
    }))
    const blocks = Array.from({ length: Math.ceil(cells.length / span.value) }, (_, b) => {
      const c = b * span.value
      const part = cells.slice(c, c + span.value)
      return {
        cells: part,
        vars: { '--rkui-plot-heatmap-step': r + c, '--rkui-plot-heatmap-span': part.length },
      }
    })
    return { label: { text: name, hidden: r % rowLabelEvery > 0 }, blocks }
  })
})

/** The last block's step. */
const lastStep = computed(
  () => values.length - 1 + Math.floor((columnLabels.length - 1) / span.value) * span.value,
)

const vars = computed(() => ({
  '--rkui-plot-heatmap-columns': columnLabels.length,
  '--rkui-plot-heatmap-rows': values.length,
  '--rkui-plot-heatmap-steps': lastStep.value,
  ...(size && { '--rkui-plot-heatmap-size': size }),
}))
</script>

<template>
  <div class="rkui-plot-heatmap" role="table" :aria-label="label" :style="vars">
    <div class="rkui-plot-heatmap-row" role="row">
      <span role="cell"></span>
      <span
        v-for="(column, c) in columns"
        :key="c"
        class="rkui-plot-heatmap-column"
        role="columnheader"
      >
        <span :class="{ 'rkui-visually-hidden': column.hidden }">{{ column.text }}</span>
      </span>
    </div>
    <div v-for="(row, r) in rows" :key="r" class="rkui-plot-heatmap-row" role="row">
      <span class="rkui-plot-heatmap-name" role="rowheader">
        <span v-if="row.label.hidden" class="rkui-visually-hidden">{{ row.label.text }}</span>
        <template v-else>{{ row.label.text }}</template>
      </span>
      <div
        v-for="(block, b) in row.blocks"
        :key="b"
        class="rkui-plot-heatmap-block"
        role="none"
        :style="block.vars"
      >
        <span
          v-for="(cell, c) in block.cells"
          :key="c"
          :class="[
            'rkui-plot-pop',
            'rkui-tooltip',
            cell.fill,
            cell.side && `rkui-plot-pop--${cell.side}`,
          ]"
          role="cell"
        >
          <span
            class="rkui-plot-pop-value rkui-visually-hidden"
            :tabindex="cell.first ? 0 : undefined"
            >{{ cell.value }}</span
          >
          <span class="rkui-tooltip-bubble" aria-hidden="true"
            ><strong>{{ cell.value }}</strong> {{ cell.name }}</span
          >
        </span>
      </div>
    </div>
  </div>
</template>
