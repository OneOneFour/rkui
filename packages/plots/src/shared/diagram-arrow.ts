/**
 * The arrowhead at the end of a diagram's link (FlowChart, Graph): a triangle ARROW_LENGTH long,
 * with its point on the target's outline. The link's line stops at its base, so that the line
 * doesn't show past the point.
 */
import { round } from './round'

type Point = [number, number]

/** How long an arrowhead is, from its base to its point. */
export const ARROW_LENGTH = 8
const ARROW_HALF_WIDTH = 4.5

/** An arrowhead with its point at `tip`, pointing `(ux, uy)`, a direction of length 1. */
export function arrowhead([tipX, tipY]: Point, ux: number, uy: number): string {
  const baseX = tipX - ux * ARROW_LENGTH
  const baseY = tipY - uy * ARROW_LENGTH
  const corners = [
    [baseX - uy * ARROW_HALF_WIDTH, baseY + ux * ARROW_HALF_WIDTH],
    [baseX + uy * ARROW_HALF_WIDTH, baseY - ux * ARROW_HALF_WIDTH],
  ]
  return `M${round(tipX)} ${round(tipY)}${corners.map(([x, y]) => `L${round(x)} ${round(y)}`).join('')}Z`
}
