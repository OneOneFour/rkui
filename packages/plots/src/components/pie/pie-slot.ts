import type { VNode } from 'vue'
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { checkPattern, type Pattern } from '@oneonefour/rkui/shared/patterns.ts'
import { readChildren } from '../../shared/child-slot'
import PieSlice from './PieSlice.vue'

/** One slice of a Pie, as it reads it. */
export interface SliceItem {
  value: number
  label: string
  hue?: HueOrHex
  pattern?: Pattern
}

/** A PieSlice read from its vnode's props, in a .vue file. */
function vnodeSlice(vnode: VNode): SliceItem {
  const { value, label, hue, pattern } = vnode.props ?? {}
  return { value, label, hue, pattern }
}

/** Stops with a clear message when a slice has no label, or its value isn't a number of 0 or more. */
function checkSlice(slice: SliceItem): void {
  if (!slice.label) throw new Error('Pie: every PieSlice needs a `label`.')
  if (typeof slice.value !== 'number' || !Number.isFinite(slice.value)) {
    throw new Error(
      `PieSlice "${slice.label}" needs a \`value\` that is a number: :value="38" (value={38} in Astro); not ${JSON.stringify(slice.value)}.`,
    )
  }
  if (slice.value < 0) {
    throw new Error(
      `PieSlice "${slice.label}" has a value of ${slice.value}: a slice's value can't be negative.`,
    )
  }
}

/**
 * Reads the slices out of a Pie's slot, in order, with each label as text (Astro hands on
 * `label={2025}` as a number) and each pattern checked. Stops with a clear message when the slot
 * holds anything but PieSlices, when a slice's label or value is missing or its value is negative,
 * or when every value is 0.
 */
export function readSlotSlices(vnodes: VNode[]): SliceItem[] {
  const slices = readChildren(vnodes, {
    group: 'Pie',
    children: [PieSlice],
    childNames: 'PieSlices',
    tag: 'rkui-plot-pie-slice',
    fromVnode: vnodeSlice,
  }).map((slice) => ({
    ...slice,
    label: slice.label === undefined ? '' : String(slice.label),
    pattern: checkPattern(slice.pattern, `PieSlice "${slice.label}"`),
  }))
  slices.forEach(checkSlice)
  if (slices.every((slice) => slice.value === 0)) {
    throw new Error('Pie: every slice is 0, so there is nothing to share out.')
  }
  return slices
}
