import type { VNode } from 'vue'
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { readChildren } from '../../shared/child-slot'
import ValueRow from './ValueRow.vue'

/** One row of a ValueRows, as it reads it. */
export interface RowItem {
  label: string
  value: number
  low: number
  high: number
  hue?: HueOrHex
}

/** A ValueRow read from its vnode's props, in a .vue file. */
function vnodeRow(vnode: VNode): RowItem {
  const { label, value, low, high, hue } = vnode.props ?? {}
  return { label, value, low, high, hue }
}

/** Stops with a clear message when a row's value or range isn't numbers, low to high. */
function checkRow(row: RowItem): void {
  const numbers = [row.value, row.low, row.high]
  if (!numbers.every((number) => typeof number === 'number' && Number.isFinite(number))) {
    throw new Error(
      `ValueRow "${row.label}" needs \`value\`, \`low\` and \`high\`, each a number: :value="3" (value={3} in Astro).`,
    )
  }
  if (!(row.low <= row.value && row.value <= row.high)) {
    throw new Error(
      `ValueRow "${row.label}" needs \`low\` <= \`value\` <= \`high\`; not ${row.low}, ${row.value} and ${row.high}.`,
    )
  }
}

/**
 * Reads the rows out of a ValueRows' slot, in order, with each label as text (Astro hands on
 * `label={2025}` as a number). Stops with a clear message when the slot holds anything but
 * ValueRow components, or a row's value or range isn't numbers, low to high.
 */
export function readSlotRows(vnodes: VNode[]): RowItem[] {
  const rows = readChildren(vnodes, {
    group: 'ValueRows',
    children: [ValueRow],
    childNames: 'ValueRow components',
    tag: 'rkui-plot-value-row',
    fromVnode: vnodeRow,
  }).map((row) => ({ ...row, label: String(row.label) }))
  rows.forEach(checkRow)
  return rows
}
