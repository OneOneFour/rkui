/**
 * Where a pie's direct labels go: outside each slice, at its middle, on the slice's side of the
 * pie, spread so none collide. A run of slices too thin for a label each shares one place, its
 * labels stacked there, one line each. A label that spreading moved away from its slice, and
 * every stack, gets a short leader line back to it, bent where the label would have sat. Sizes
 * are in px, for labels at 0.8rem.
 */
import { fitLabel, fittedGap, labelWidth, LABEL_GAP, spreadLines } from './labels'
import type { Wedge } from './pie'

/** How far outside the pie a label sits. */
const LABEL_OUT = 10
/** How much further out a label with a leader sits, to give the line room. */
const LEADER_ROOM = 8
/** How far a label may move from its slice's middle without a leader. */
const REACH = 4
/** How far outside the pie a leader starts, clear of the outline, before it bends at LABEL_OUT. */
const LEADER_START = 3
/** How far a leader stops before its label. */
const LEADER_END = 3
/** The space between a label's name and its value. */
const SPACE = 4

/** One slice to label: its wedge, its name and its value as written. */
export interface SliceText {
  wedge: Wedge
  name: string
  detail: string
}

/** A line of a placed label, with the index of the slice it names. */
export interface LabelLine {
  slice: number
  name: string
  detail: string
  y: number
}

/** A placed label: one line, or a stack for a run of thin slices. */
export interface PieLabel {
  lines: LabelLine[]
  x: number
  /** Which end of the text is at `x`: the middle for a lone slice that is the whole pie. */
  anchor: 'start' | 'end' | 'middle'
  /** From the pie's edge to the label, when it needs one: its points, each [x, y]. */
  leader?: [number, number][]
}

/** The pie and the room its labels have. */
export interface PieFrame {
  cx: number
  cy: number
  radius: number
  /** The drawing's width and height: labels stay inside it. */
  width: number
  height: number
}

/** A run of slices that share a label's place. */
interface Group {
  slices: number[]
  angle: number
  side: 1 | -1
  /** The middle of its first line: where it would sit, and where it is spread to. */
  rest: number
  y: number
  /** The space between the middles of its lines. */
  gap: number
}

/**
 * The slices in runs: each slice on its own, except that slices next to each other whose arc at
 * the labels is shorter than a line run together. Empty slices get no label.
 */
function groups(slices: readonly SliceText[], frame: PieFrame): Group[] {
  const out = frame.radius + LABEL_OUT
  const thin = (wedge: Wedge) => (wedge.end - wedge.start) * out < LABEL_GAP
  const runs: number[][] = []
  slices.forEach(({ wedge }, i) => {
    if (wedge.share === 0) return
    const last = runs.at(-1)
    const previous = last && slices[last.at(-1)!].wedge
    if (last && previous && thin(previous) && thin(wedge)) last.push(i)
    else runs.push([i])
  })
  return runs.map((run) => {
    const angle = (slices[run[0]].wedge.start + slices[run.at(-1)!].wedge.end) / 2
    const rest = frame.cy - out * Math.cos(angle) - ((run.length - 1) * LABEL_GAP) / 2
    const side = Math.sin(angle) >= 0 ? 1 : -1
    return { slices: run, angle, side, rest, y: rest, gap: LABEL_GAP }
  })
}

/**
 * Spreads one side's groups down the drawing so their lines are LABEL_GAP apart, all inside its
 * height; when it is too short for that, they close up to fit. A stack's lines stay together.
 */
function spread(side: Group[], frame: PieFrame): void {
  const top = LABEL_GAP / 2
  const bottom = frame.height - LABEL_GAP / 2
  const lines = side.reduce((sum, group) => sum + group.slices.length, 0)
  const gap = fittedGap(lines, top, bottom)
  side.sort((a, b) => a.rest - b.rest)
  const ys = spreadLines(
    side.flatMap((group) => group.slices.map((_, i) => group.rest + i * gap)),
    top,
    bottom,
    gap,
  )
  let line = 0
  for (const group of side) {
    group.gap = gap
    group.y = ys[line]
    line += group.slices.length
  }
}

/** How far across from the pie's centre a label at `y` to `y2` sits, clear of the pie. */
function across(y: number, y2: number, frame: PieFrame): number {
  const out = frame.radius + LABEL_OUT
  const nearest = Math.max(0, y - frame.cy, frame.cy - y2)
  return Math.sqrt(Math.max(0, out * out - nearest * nearest))
}

/**
 * The leader of a group whose label is at `x`, its lines from `group.y` to `last`: out from the
 * slices' middle along the radius to where the label would sit, then to the label's nearest line
 * (a stack's near end, or the line beside the bend). Bent there, it keeps outside the pie, where a
 * straight line from the slice to a label far below it would cut across.
 */
function leaderPoints(group: Group, x: number, last: number, frame: PieFrame): [number, number][] {
  const along = (out: number): [number, number] => [
    frame.cx + out * Math.sin(group.angle),
    frame.cy - out * Math.cos(group.angle),
  ]
  const bend = along(frame.radius + LABEL_OUT)
  const y = Math.min(Math.max(bend[1], group.y), last)
  return [along(frame.radius + LEADER_START), bend, [x - group.side * LEADER_END, y]]
}

/** Each slice's label, placed outside the pie, with leaders where they moved or share a place. */
export function placePieLabels(slices: readonly SliceText[], frame: PieFrame): PieLabel[] {
  const all = groups(slices, frame)
  for (const side of [1, -1])
    spread(
      all.filter((group) => group.side === side),
      frame,
    )
  return all.map((group) => {
    const { gap } = group
    const count = group.slices.length
    const last = group.y + (count - 1) * gap
    const leads = count > 1 || Math.abs(group.y - group.rest) > REACH
    // A lone slice that is the whole pie is named under the pie's middle.
    const whole = count === 1 && slices[group.slices[0]].wedge.share === 1
    const x = whole
      ? frame.cx
      : frame.cx + group.side * (across(group.y, last, frame) + (leads ? LEADER_ROOM : 0))
    const anchor = whole ? 'middle' : group.side > 0 ? 'start' : 'end'
    const room = whole ? frame.width : group.side > 0 ? frame.width - x : x
    // Clockwise is down the right side and up the left, so a stack on the left reads upwards.
    const order = group.side > 0 ? group.slices : [...group.slices].reverse()
    const lines = order.map((slice, i) => {
      const { name, detail } = slices[slice]
      const fitted = fitLabel(name, room - labelWidth(detail) - SPACE)
      return { slice, name: fitted, detail, y: group.y + i * gap }
    })
    const leader = leads ? leaderPoints(group, x, last, frame) : undefined
    return { lines, x, anchor, leader }
  })
}
