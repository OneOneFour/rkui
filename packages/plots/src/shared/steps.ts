/**
 * The colour scales' steps, by name, and how an element is filled with one. Each step has a token
 * in tokens/plots.css (`seq-3` is `--rkui-plot-seq-3`, and `warm-2` is `--rkui-plot-div-warm-2`)
 * and a class, `.rkui-plot-fill-<step>`, that sets `fill` and `background` to it.
 */
import { hueVars, type HueOrHex } from '@oneonefour/rkui/shared/hues.ts'

/** The sequential scale, for magnitudes, from the lightest step to the strongest. */
export const SEQUENTIAL = [
  'seq-1',
  'seq-2',
  'seq-3',
  'seq-4',
  'seq-5',
  'seq-6',
  'seq-7',
  'seq-8',
  'seq-9',
] as const

/** The diverging scale, for anomalies, from the strongest cold step through the middle. */
export const DIVERGING = [
  'cold-5',
  'cold-4',
  'cold-3',
  'cold-2',
  'cold-1',
  'mid',
  'warm-1',
  'warm-2',
  'warm-3',
  'warm-4',
  'warm-5',
] as const

/**
 * A step of either scale, e.g. 'seq-3' or 'warm-2', or 'none', the panel colour, for a cell with
 * no value. (Read from the lists above, so the two can't drift.)
 */
export type Step = (typeof SEQUENTIAL)[number] | (typeof DIVERGING)[number] | 'none'

/** Every step, for checking one a page writes. */
const STEPS: readonly string[] = [...SEQUENTIAL, ...DIVERGING, 'none']

/** How to fill an element: its class, and the custom properties it needs. */
export interface StepFill {
  class: string
  vars: Record<string, string>
}

/**
 * The fill for a `step`, or for a `hue` (a palette hue or a hex code) when there is no step, or
 * 'none' when there is neither. A step that isn't one of the scales' stops the build with a clear
 * message; an empty one (a bare `step`) counts as none.
 */
export function stepFill(step: Step | undefined, hue: HueOrHex | undefined): StepFill {
  if (step && !STEPS.includes(step)) {
    throw new Error(
      `"${step}" isn't a colour scale step. Use seq-1 to seq-9, cold-5 to cold-1, mid, ` +
        'warm-1 to warm-5, or none.',
    )
  }
  if (step || !hue) return { class: `rkui-plot-fill-${step || 'none'}`, vars: {} }
  return { class: 'rkui-plot-fill-hue', vars: hueVars(hue, { fill: '--rkui-plot-hue' }) }
}
