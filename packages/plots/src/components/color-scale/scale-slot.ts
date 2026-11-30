import type { VNode } from 'vue'
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { checkPattern, type Pattern } from '@oneonefour/rkui/shared/patterns.ts'
import { readChildren } from '../../shared/child-slot'
import type { Step } from '../../shared/steps'
import ScaleStep from './ScaleStep.vue'

/** One step of a scale, as the ColorScale reads it. */
export interface StepItem {
  step?: Step
  hue?: HueOrHex
  label: string
  edge?: string
  edgeNote?: string
  pattern?: Pattern
}

/** A ScaleStep read from its vnode's props, which a .vue file may write in kebab-case. */
function vnodeStep(vnode: VNode): StepItem {
  const props = vnode.props ?? {}
  return {
    step: props.step,
    hue: props.hue,
    label: String(props.label),
    edge: props.edge,
    edgeNote: props.edgeNote ?? props['edge-note'],
    pattern: props.pattern,
  }
}

/**
 * Reads the steps out of a ColorScale's slot, in order, with each pattern checked. Stops with a
 * clear message when the slot holds anything but ScaleSteps, or a pattern isn't one.
 */
export function readSlotSteps(vnodes: VNode[]): StepItem[] {
  return readChildren(vnodes, {
    group: 'ColorScale',
    children: [ScaleStep],
    childNames: 'ScaleSteps',
    tag: 'rkui-plot-scale-step',
    fromVnode: vnodeStep,
  }).map((item) => ({ ...item, pattern: checkPattern(item.pattern, `ScaleStep "${item.label}"`) }))
}
