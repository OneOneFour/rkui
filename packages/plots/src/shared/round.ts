/** Rounds a coordinate in px to a tenth, as the SVG paths are written, to keep them short. */
export function round(value: number): number {
  return Math.round(value * 10) / 10
}
