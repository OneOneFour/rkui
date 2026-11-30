/**
 * Where a plot's direct labels go: at the end of each series, spread so none collide, or, on a
 * narrow plot, in a key above it. Sizes are in px, for labels at 0.8rem (about 13px).
 */
/** Plots narrower than this label their series in a key above the plot, not at the series' ends. */
export const NARROW_PLOT = 560
/** Pixels between the baselines of two stacked end labels, when the plot has room for them. */
export const LABEL_GAP = 17
/** The height of each row of the key. */
export const KEY_ROW = 17
/** The width of the swatch before each label in the key. */
export const KEY_SWATCH = 22
/** The space between the swatch and its label. */
export const KEY_SWATCH_GAP = 7
/** The space after each label in the key, before the next swatch. */
const KEY_GAP = 14
/** The middle of the first row's text, down from the key's top: half a row, rounded up. */
const KEY_TEXT_MIDDLE = 9

/** A series that stops this many x steps or fewer before the axis's end is taken to run to it. */
export const NEAR_END = 2
/** How far end labels keep inside the plot's top and bottom: about half a label's height. */
const EDGE_INSET = 6
/** The space between a series' end and a label right of it. */
const RIGHT_GAP = 10
/** The space between a series' end and a label left of it, which ends there. */
const LEFT_GAP = 6
/** How far a label left of its series' end sits above it, clear of the line. */
const LEFT_LIFT = 10
/** How far a label right of its series' end may sit above or below it without a leader line. */
const RIGHT_REACH = 4
/** How much further from its series' end a label with a leader line sits, to give the line room. */
const LEADER_ROOM = 8
/** The most room a label right of its series' end takes before its text: with a leader line. */
export const END_LABEL_ROOM = RIGHT_GAP + LEADER_ROOM

/** About how wide a character of a label is at 0.8rem: bold, as end labels are, or regular. */
const CHAR_WIDTH = { bold: 7.2, regular: 6.7 }

/** A label's weight: 'bold', as end labels and the key's are, or 'regular', as axis titles are. */
export type LabelWeight = keyof typeof CHAR_WIDTH

/** About how wide a label is; bold when `weight` is left out. */
export function labelWidth(text: string, weight: LabelWeight = 'bold'): number {
  return text.length * CHAR_WIDTH[weight]
}

/** `text`, cut short with an ellipsis when wider than `room` px; bold when `weight` is left out. */
export function fitLabel(text: string, room: number, weight: LabelWeight = 'bold'): string {
  if (labelWidth(text, weight) <= room) return text
  const chars = Math.max(1, Math.floor(room / CHAR_WIDTH[weight]) - 1)
  return `${text.slice(0, chars).trimEnd()}…`
}

/**
 * The space between the middles of `count` lines spread from `top` to `bottom`: LABEL_GAP, or less
 * when they need more room than that, so they close up to fit.
 */
export function fittedGap(count: number, top: number, bottom: number): number {
  const room = Math.max(0, bottom - top)
  return count > 1 ? Math.min(LABEL_GAP, room / (count - 1)) : LABEL_GAP
}

/**
 * Lines spread down from `top` to `bottom`, at least `gap` apart: `ys` are where they would sit,
 * in order down. A line too close under the one above it moves down, and lines pushed below
 * `bottom` come back up, pushing the ones above them up too.
 */
export function spreadLines(
  ys: readonly number[],
  top: number,
  bottom: number,
  gap: number,
): number[] {
  const spread = [...ys]
  for (let i = 0; i < spread.length; i++) {
    spread[i] = Math.max(spread[i], i > 0 ? spread[i - 1] + gap : top)
  }
  for (let i = spread.length - 1; i >= 0; i--) {
    spread[i] = Math.min(spread[i], i < spread.length - 1 ? spread[i + 1] - gap : bottom)
  }
  return spread
}

/** What end labels are placed against. */
export interface LabelFrame {
  /** The plot's top and bottom edges inside the whole drawing, in px. */
  plot: { top: number; bottom: number }
  /** Width kept free right of the plot for labels; 0 when they sit inside the plot. */
  gutter: number
}

/** One series to label, at its end. */
export interface EndLabelInput {
  /** The series' end, in px from the drawing's top left: its last value, say. */
  x: number
  y: number
  /** Whether the series runs to the plot's end, or near it. */
  atEnd: boolean
  text: string
  /** A bold label; a quiet one when left out. */
  emphasis?: boolean
  /** Pixels to move the label down (up if negative) before the labels are spread. */
  dy?: number
}

/** A label placed against its series. */
export interface PlacedLabel {
  /** The index of its series among the inputs. */
  item: number
  text: string
  emphasis: boolean
  x: number
  y: number
  anchor: 'start' | 'end'
  /** The series' end, where the leader line starts. */
  fromX: number
  fromY: number
  /** Whether the label moved away from its series' end and needs a leader line back to it. */
  leader: boolean
}

/**
 * Direct labels at each series' end. With a gutter (wide plots) every label sits right of
 * its series' end. Without one (narrow plots), a series that runs to the plot's end is labelled
 * left of its end and a little above it, and one that stops earlier to the right. Labels on the
 * same side are then spread LABEL_GAP apart, all inside the plot's height; when the plot is too
 * short for that, they close up to fit it. A label right of its series' end gets a leader line
 * when spreading moved it more than RIGHT_REACH from where it would sit (kept inside the plot's
 * height, so a series ending at the top gets none); one left of the end, when it moved more than
 * LABEL_GAP. A label with a leader sits LEADER_ROOM further from the end, to give the line room.
 */
export function placeEndLabels(items: readonly EndLabelInput[], frame: LabelFrame): PlacedLabel[] {
  const top = frame.plot.top + EDGE_INSET
  const bottom = frame.plot.bottom - EDGE_INSET
  const placed = items.map((input, item) => {
    const left = input.atEnd && frame.gutter === 0
    // Where the label would sit if nothing else were in the way, kept inside the plot's height: a
    // move only to fit there needs no leader.
    const rest = Math.max(top, Math.min(bottom, input.y + (input.dy ?? 0) - (left ? LEFT_LIFT : 0)))
    return {
      item,
      text: input.text,
      emphasis: input.emphasis ?? false,
      side: input.atEnd ? 'end' : 'early',
      anchor: left ? ('end' as const) : ('start' as const),
      x: input.x + (left ? -LEFT_GAP : RIGHT_GAP),
      y: rest,
      rest,
      fromX: input.x,
      fromY: input.y,
    }
  })
  placed.sort((a, b) => a.y - b.y)
  for (const side of ['end', 'early']) {
    const group = placed.filter((label) => label.side === side)
    const gap = fittedGap(group.length, top, bottom)
    const ys = spreadLines(
      group.map((label) => label.y),
      top,
      bottom,
      gap,
    )
    group.forEach((label, i) => (label.y = ys[i]))
  }
  // Everything but the side and resting place, which were only needed for spreading.
  return placed.map(({ side, rest, ...label }) => {
    const moved = Math.abs(label.y - rest)
    const leader = moved > (label.anchor === 'start' ? RIGHT_REACH : LABEL_GAP)
    const away = label.anchor === 'start' ? LEADER_ROOM : -LEADER_ROOM
    return { ...label, x: leader ? label.x + away : label.x, leader }
  })
}

/** A label's place in a narrow plot's key: `y` is the middle of its row's text. */
export interface KeyItem {
  text: string
  x: number
  y: number
}

/**
 * The key of a narrow plot: the labels in order, left to right from `left`, each after its
 * swatch, wrapping to a new row when the next one would pass `right`. A label too long for a row
 * of its own is cut short to fit.
 */
export function keyLayout(
  texts: readonly string[],
  left: number,
  right: number,
): { items: KeyItem[]; rows: number } {
  let x = left
  let row = 0
  const room = right - left - KEY_SWATCH - KEY_SWATCH_GAP
  const items = texts.map((whole) => {
    const text = fitLabel(whole, room)
    const width = KEY_SWATCH + KEY_SWATCH_GAP + labelWidth(text)
    if (x > left && x + width > right) {
      row += 1
      x = left
    }
    const item = { text, x, y: KEY_TEXT_MIDDLE + row * KEY_ROW }
    x += width + KEY_GAP
    return item
  })
  return { items, rows: texts.length ? row + 1 : 0 }
}
