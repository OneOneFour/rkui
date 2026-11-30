/**
 * Where a Plot's notes go in one drawing (PlotNote). A short leader runs from the note's point to
 * its card, above the point or below it. The card starts just before the leader and runs right,
 * or, in the last 30% of the plot, as a PlotMarker's label does, ends just past it and runs left.
 * The leader meets it LEADER_INSET in from its corner, so at the plot's left and right ends a card
 * reaches that far past the plot.
 *
 * What is kept: each card stays inside its box, and scrolls inside if its text needs more room.
 * Across, the box runs from the card's near edge no further than WIDEST, half the plot, or the
 * plot's far end. Up or down, it runs from the leader's end to the plot's edge, but stops short of
 * every other note's point on that side, and of halfway to a card facing it, counting only the
 * notes whose boxes could share its width. So no card covers another note's card, leader or point.
 * Each card goes on the side of its point with more room, or on the other side when that leaves it,
 * or a card before it in the slot, less than a line; when neither side does, the Plot stops the
 * build with a clear message. The boxes are shares of the drawing, so they hold however much the
 * drawing shrinks to fit its column.
 */
import type { Extent } from '../../shared/scale'
import type { XAxis } from '../../shared/x-axis'
import type { NoteItem } from './layer-items'
import type { Box, Drawing } from './plot-layout'
import { asWritten } from './x-values'

/** How far the leader runs from the note's point to its card, in px. */
const LEADER = 18
/** How far along the card's edge the leader meets it, from the card's near corner, in px. */
const LEADER_INSET = 14
/** The share of the plot's width past which a card runs left, not right. */
const FLIP = 0.7
/** The widest a card is, in px of the drawing at its own size: 16rem at the usual 16px. */
const WIDEST = 256
/** The least room a card has from its leader's end, in px: about a line of text. */
const LEAST_ROOM = 32
/** The room a card keeps from another note's point, or from a card facing it, in px. */
const GAP = 4
/** The radius of the dot at the note's point, in px. */
export const NOTE_DOT = 3

/** The side of its point a note's card is on. */
export type NoteSide = 'above' | 'below'

/** A note placed in one drawing. */
export interface PlacedNote {
  note: NoteItem
  /** The note's point, in px. */
  x: number
  y: number
  /** Where the leader meets the card, in px down. */
  end: number
  /** Where the card goes and how big it may grow, as shares of the drawing, and when it comes in. */
  style: Record<string, string>
}

/** A note's point, in px, and the width its card may take, whichever side it is on. */
interface Spot {
  x: number
  y: number
  leftward: boolean
  left: number
  right: number
}

/**
 * Stops with a clear message when a note's `x` or `y` isn't a number on its axis. `write` turns a
 * place on the axis into the number the page writes for it.
 */
function checkAxis(
  axis: 'x' | 'y',
  value: number,
  [low, high]: Extent,
  drawing: string,
  write = (at: number) => at,
) {
  if (!Number.isFinite(value)) {
    throw new Error(
      `PlotNote needs \`${axis}\` as a number: :${axis}="12" (${axis}={12} in Astro).`,
    )
  }
  if (value < low || value > high) {
    const [from, to] = [write(low), write(high)].sort((a, b) => a - b)
    throw new Error(
      `PlotNote's \`${axis}\` is on the ${axis} axis, from ${from} to ${to} on its ${drawing} drawing; not ${write(value)}.`,
    )
  }
}

/**
 * Stops with a clear message when `note` is in a streamgraph, which has no y scale for its `y`, or
 * its `x` or `y` is outside the axes of `drawing`, whose x axis is `xAxis`.
 */
export function checkNote(note: NoteItem, drawing: Drawing, xAxis: XAxis): void {
  if (drawing.stacked === 'stream') {
    throw new Error(
      'Plot: a streamgraph (stacked="stream") has no y scale, so a PlotNote\'s `y` means nothing in it. A PlotMarker can mark a step instead.',
    )
  }
  checkAxis('x', note.x, drawing.xDomain, drawing.name, (at) => asWritten(xAxis, at))
  checkAxis('y', note.y, drawing.yDomain, drawing.name)
}

/** Where `note`'s point is in `drawing`, and the width its card may take. */
function spotOf(note: NoteItem, drawing: Drawing): Spot {
  const { plot, width } = drawing
  const x = drawing.x(note.x)
  const y = drawing.y(note.y)
  const leftward = x > plot.left + (plot.right - plot.left) * FLIP
  // The card's near edge, LEADER_INSET before the leader, inside the drawing.
  const edge = leftward ? Math.min(width, x + LEADER_INSET) : Math.max(0, x - LEADER_INSET)
  const across = Math.min(
    WIDEST,
    (plot.right - plot.left) / 2,
    leftward ? edge - plot.left : plot.right - edge,
  )
  return {
    x,
    y,
    leftward,
    left: leftward ? edge - across : edge,
    right: leftward ? edge : edge + across,
  }
}

/** Where the leader from a point at `y` meets its card on `side`, in px down. */
function leaderEnd(y: number, side: NoteSide): number {
  return side === 'below' ? y + LEADER : y - LEADER
}

/**
 * How much room the card of `spots[k]` has on `side`, in px from its leader's end: to the plot's
 * edge, short of each other note's point on that side, and of halfway to each card facing it, of
 * the notes whose sides are known; only notes whose boxes could share its width count.
 */
function roomOf(
  k: number,
  side: NoteSide,
  spots: Spot[],
  sides: (NoteSide | undefined)[],
  plot: Box,
) {
  const me = spots[k]
  const down = side === 'below'
  // Distances in px away from the point, down for a card below it and up for one above it.
  const away = (y: number) => (down ? y : -y)
  const end = away(leaderEnd(me.y, side))
  let far = away(down ? plot.bottom : plot.top)
  spots.forEach((other, j) => {
    if (j === k || other.left >= me.right || me.left >= other.right) return
    if (away(other.y) >= away(me.y)) far = Math.min(far, away(other.y) - GAP)
    const facing = sides[j] !== undefined && sides[j] !== side
    const otherEnd = facing ? away(leaderEnd(other.y, sides[j] as NoteSide)) : 0
    if (facing && otherEnd > end) far = Math.min(far, (end + otherEnd) / 2 - GAP / 2)
  })
  return far - end
}

/**
 * The side of its point each of `notes` has its card on in `drawing`: the one with more room, or
 * the other when that leaves it, or a card before it, less than LEAST_ROOM. Stops with a clear
 * message when neither side will do.
 */
export function noteSides(notes: NoteItem[], drawing: Drawing): NoteSide[] {
  const { plot } = drawing
  const spots = notes.map((note) => spotOf(note, drawing))
  const sides: (NoteSide | undefined)[] = notes.map(() => undefined)
  // Whether each card placed so far, this one too, still has a line's room.
  const roomy = () =>
    sides.every((side, j) => !side || roomOf(j, side, spots, sides, plot) >= LEAST_ROOM)
  spots.forEach((spot, k) => {
    const roomier: NoteSide = plot.bottom - spot.y > spot.y - plot.top ? 'below' : 'above'
    const other: NoteSide = roomier === 'below' ? 'above' : 'below'
    for (const side of [roomier, other]) {
      sides[k] = side
      if (roomy()) return
    }
    const { x, y } = notes[k]
    throw new Error(
      `Plot: the PlotNote at x ${x}, y ${y} has no room for its card on the ${drawing.name} drawing: above or below its point, it would cover another note's point or card, or have less than a line. Move the notes further apart, or make them one note.`,
    )
  })
  return sides as NoteSide[]
}

/** `notes` placed in `drawing`, each with its card on its side of `sides`. */
export function placeNotes(notes: NoteItem[], drawing: Drawing, sides: NoteSide[]): PlacedNote[] {
  const { width, height, plot } = drawing
  const spots = notes.map((note) => spotOf(note, drawing))
  const share = (px: number, whole: number) => `${((100 * px) / whole).toFixed(2)}%`
  return notes.map((note, k) => {
    const { x, y, leftward, left, right } = spots[k]
    const side = sides[k]
    const end = leaderEnd(y, side)
    const room = Math.max(0, roomOf(k, side, spots, sides, plot))
    const style = {
      [leftward ? 'right' : 'left']: share(leftward ? width - right : left, width),
      [side === 'below' ? 'top' : 'bottom']: share(side === 'below' ? end : height - end, height),
      maxInlineSize: share(right - left, width),
      maxBlockSize: share(room, height),
      // It comes in as the layer before it in the slot finishes.
      '--rkui-plot-order': String(Math.max(0, note.after - 1)),
    }
    return { note, x, y, end, style }
  })
}
