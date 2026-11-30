/**
 * A pie's geometry: each slice's share of the whole and its angles, the path of a slice, with or
 * without a hole, and the hole's radius. Angles are in radians, clockwise from 12 o'clock.
 */
import { round } from './round'

/** A slice's place in the pie. */
export interface Wedge {
  /** Its share of the whole, from 0 to 1. */
  share: number
  start: number
  end: number
}

/** The slices' shares and angles, in order, clockwise from 12 o'clock. */
export function wedges(values: readonly number[]): Wedge[] {
  const total = values.reduce((sum, value) => sum + value, 0)
  let start = 0
  return values.map((value) => {
    const share = value / total
    const end = start + share * 2 * Math.PI
    const wedge = { share, start, end }
    start = end
    return wedge
  })
}

/** The point `radius` out from the centre at `angle`, as "x y". */
function at(cx: number, cy: number, radius: number, angle: number): string {
  return `${round(cx + radius * Math.sin(angle))} ${round(cy - radius * Math.cos(angle))}`
}

/**
 * An arc of `radius` from `from` to `to`, clockwise or back, from wherever the path is. One arc
 * can't go more than half way round (its end would meet its start), so a wider one goes in two
 * halves, split at its middle.
 */
function arcs(
  cx: number,
  cy: number,
  radius: number,
  from: number,
  to: number,
  clockwise: boolean,
) {
  const r = round(radius)
  const flag = clockwise ? 1 : 0
  const arc = (angle: number) => `A${r} ${r} 0 0 ${flag} ${at(cx, cy, radius, angle)}`
  return Math.abs(to - from) > Math.PI ? arc((from + to) / 2) + arc(to) : arc(to)
}

/**
 * The path of a slice from `start` to `end`, between `inner` (0 for no hole) and `outer`, round
 * the centre (`cx`, `cy`). A slice that is the whole pie closes its circle (and the hole's, which
 * goes round the other way so the fill leaves it out) with no edge to the centre.
 */
export function slicePath(
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  start: number,
  end: number,
): string {
  const whole = end - start >= 2 * Math.PI - 1e-9
  const outside = `M${at(cx, cy, outer, start)}${arcs(cx, cy, outer, start, end, true)}`
  if (inner === 0) return whole ? `${outside}Z` : `${outside}L${round(cx)} ${round(cy)}Z`
  const hole = `${at(cx, cy, inner, end)}${arcs(cx, cy, inner, end, start, false)}Z`
  return whole ? `${outside}ZM${hole}` : `${outside}L${hole}`
}

/** The most of the radius a hole may take, so the ring stays thick enough to read. */
const MOST_HOLE = 0.8

/** A hole's radius in px, from a share of the radius or a length in px or rem; undefined if neither. */
function holePx(hole: number | string, radius: number): number | undefined {
  // A share may come as text, as a .vue file's hole="0.5" does.
  const share = typeof hole === 'number' ? hole : /^\d*\.?\d+$/.test(hole) ? Number(hole) : NaN
  if (share >= 0) return share * radius
  const length = /^(\d*\.?\d+)(px|rem)$/.exec(String(hole).trim())
  if (length) return Number(length[1]) * (length[2] === 'rem' ? 16 : 1)
  return undefined
}

/**
 * The radius of the hole in a pie of `radius` px: `hole` as a share of the radius, or as a length
 * in px or rem, at 16px to the rem, as the drawing is; 0 for none. Stops with a clear message on
 * anything else, or on a hole too big to leave a ring.
 */
export function holeRadius(hole: number | string | undefined, radius: number): number {
  if (hole === undefined) return 0
  const px = holePx(hole, radius)
  if (px === undefined) {
    throw new Error(
      `Pie: \`hole\` is a share of the radius, such as :hole="0.5" (hole={0.5} in Astro), or a length in px or rem, such as hole="3rem"; not ${JSON.stringify(hole)}.`,
    )
  }
  if (px > MOST_HOLE * radius) {
    throw new Error(
      `Pie: a \`hole\` of ${JSON.stringify(hole)} leaves too thin a ring. It can be up to ${MOST_HOLE} of the radius: ${MOST_HOLE * radius}px, or ${(MOST_HOLE * radius) / 16}rem.`,
    )
  }
  return px
}
