/**
 * Where everything in a Pie's drawings goes: the slices' paths, the words for each slice's value
 * and share, and, in the labelled drawing, the labels round the pie. Plain maths.
 */
import { placePieLabels, type PieLabel } from '../../shared/pie-labels'
import { slicePath, type Wedge } from '../../shared/pie'

/** The pie's radius, in px, in every drawing. */
export const RADIUS = 100

/**
 * How many slices light up when hovered or focused: as many as pie.css has a line for. The ones
 * after them are still drawn and named, but aren't stops for the Tab key.
 */
export const LIT_SLICES = 24

/** The ways a Pie names its slices, for checking the one a page writes. */
export const LEGENDS: readonly string[] = ['labels', 'key', 'none']

/** How a Pie names its slices: 'labels' beside each slice, a 'key' beside the pie, or 'none'. */
export type Legend = 'labels' | 'key' | 'none'

/** One drawing of a Pie. */
export interface PieDrawing {
  /** 'labelled', with labels round the pie, or 'plain', the pie alone. */
  name: 'labelled' | 'plain'
  width: number
  height: number
  cx: number
  cy: number
  /** Each slice's path; empty for a slice of 0. */
  paths: string[]
  labels: PieLabel[]
}

/** Where a slice's readout points, as percentages of its drawing, and which way it opens. */
export interface TipPlace {
  left: number
  top: number
  /** 'left' for a slice on the pie's right, so the readout opens over the pie, and 'right' for one on its left. */
  opens: 'left' | 'right'
}

/**
 * The drawings' sizes. The labelled one has room for labels either side, and is shown in columns
 * of its width or more (pie.css); the plain one is the pie with room for its shadow.
 */
const SIZES = {
  labelled: { width: 560, height: 260 },
  plain: { width: 220, height: 220 },
}

/**
 * A share as a percentage, rounded so that it never reads as all or none when it isn't: to one
 * decimal within 1% of either end, and "<0.1%" or ">99.9%" closer to them than that.
 */
function shareText(share: number, locale: string): string {
  const percent = (digits: number) =>
    new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: digits })
  if (share > 0 && share < 0.001) return `<${percent(1).format(0.001)}`
  if (share > 0.999 && share < 1) return `>${percent(1).format(0.999)}`
  const nearEnd = (share > 0 && share < 0.01) || (share > 0.99 && share < 1)
  return percent(nearEnd ? 1 : 0).format(share)
}

/** A number to three decimals, for the directions in the inline styles. */
const short = (value: number) => Math.round(value * 1000) / 1000

/**
 * The way out from the pie's centre through the middle of a slice, as x and y of length 1, which
 * the slice moves along when it pops (pie.css); none for a slice that is the whole pie.
 */
export function outward(wedge: Wedge): { x: number; y: number } {
  if (wedge.share >= 1) return { x: 0, y: 0 }
  const middle = (wedge.start + wedge.end) / 2
  return { x: short(Math.sin(middle)), y: short(-Math.cos(middle)) }
}

/**
 * Where the readout of a slice in `drawing` points: on the slice's middle, 60% of the way out from
 * the hole (`inner` px, 0 for none) to the edge.
 */
export function tipPlace(drawing: PieDrawing, wedge: Wedge, inner: number): TipPlace {
  const middle = (wedge.start + wedge.end) / 2
  const out = inner + 0.6 * (RADIUS - inner)
  const x = drawing.cx + out * Math.sin(middle)
  const y = drawing.cy - out * Math.cos(middle)
  return {
    left: short((x / drawing.width) * 100),
    top: short((y / drawing.height) * 100),
    opens: x >= drawing.cx ? 'left' : 'right',
  }
}

/** A slice's value and share as words, such as "146 (44%)", with the unit after the value. */
export function sliceDetail(
  value: number,
  share: number,
  unit: string | undefined,
  locale: string,
) {
  const number = new Intl.NumberFormat(locale).format(value)
  return `${number}${unit ? ` ${unit}` : ''} (${shareText(share, locale)})`
}

/** One drawing of the pie: `labelled`, or `plain`, with a hole of `inner` px (0 for none). */
function drawPie(
  name: PieDrawing['name'],
  wedges: readonly Wedge[],
  inner: number,
  texts: readonly { name: string; detail: string }[],
): PieDrawing {
  const { width, height } = SIZES[name]
  const cx = width / 2
  const cy = height / 2
  const paths = wedges.map((wedge) =>
    wedge.share > 0 ? slicePath(cx, cy, inner, RADIUS, wedge.start, wedge.end) : '',
  )
  const labels =
    name === 'labelled'
      ? placePieLabels(
          wedges.map((wedge, i) => ({ wedge, ...texts[i] })),
          { cx, cy, radius: RADIUS, width, height },
        )
      : []
  return { name, width, height, cx, cy, paths, labels }
}

/**
 * The drawings a Pie shows, and how it names its slices. With 'labels', the labelled drawing and
 * the plain one, for a narrow column; with the other legends, the plain one. When a label had to
 * be cut short to fit, the names can't be read round the pie, so it shows the plain drawing and
 * the key instead, as in a narrow column.
 */
export function drawPies(
  legend: Legend,
  wedges: readonly Wedge[],
  inner: number,
  texts: readonly { name: string; detail: string }[],
): { legend: Legend; drawings: PieDrawing[] } {
  const plain = drawPie('plain', wedges, inner, texts)
  if (legend !== 'labels') return { legend, drawings: [plain] }
  const labelled = drawPie('labelled', wedges, inner, texts)
  const cut = labelled.labels.some((group) =>
    group.lines.some((line) => line.name !== texts[line.slice].name),
  )
  return cut ? { legend: 'key', drawings: [plain] } : { legend, drawings: [labelled, plain] }
}
