/**
 * A flow chart's layout, left to right: where each node sits, its outline, and the route of each
 * link (flow-routes.ts), for FlowChart.vue to draw. Sizes are in SVG units, a pixel at 16px to the
 * rem.
 *
 * - **Columns.** A node's column is its number of steps from the first node, along the longest
 *   chain of forward links. A link is forward unless it goes back to a node on the way to it.
 * - **Rows.** A node sits in its parent's row, moved down by its place among the parent's forward
 *   links, so branches stack; it takes the next free row when that one is taken. `row` sets it.
 * - **Links** are routed between the placed nodes by flow-routes.ts.
 */
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { FONT_SIZE, textWidth } from './diagram-text'
import { roomBefore, routeLinks } from './flow-routes'
import { round } from './round'

/** A node's outline: a box (the default), a pill, or a decision's diamond. */
export type FlowShape = 'box' | 'pill' | 'decision'

/** One node, as a FlowNode gives it. `to` and `branches` are space-separated lists. */
export interface FlowNodeItem {
  id: string
  label: string
  shape?: FlowShape
  hue?: HueOrHex
  to?: string
  branches?: string
  slow?: boolean
  row?: number
}

/** A node in its column and row. */
export interface GridNode {
  item: FlowNodeItem
  column: number
  row: number
}

/**
 * A node in place: its centre, half its size, its outline as a path, and how far from its centre
 * a link may meet its bottom.
 */
export interface PlacedNode extends GridNode {
  x: number
  y: number
  halfWidth: number
  halfHeight: number
  outline: string
  /** Along a box's or a pill's flat bottom, or halfway along a diamond's lower sides. */
  reach: number
}

/** A link in place: its line, its arrowhead, and its branch label, if it has one. */
export interface PlacedLink {
  from: string
  to: string
  path: string
  head: string
  branch?: BranchLabel
}

/** A branch's label: its text, where it sits, and which end of it sits there. */
export interface BranchLabel {
  text: string
  x: number
  y: number
  anchor: 'start' | 'end'
}

export interface FlowLayout {
  nodes: PlacedNode[]
  links: PlacedLink[]
  width: number
  height: number
}

/** A link between two nodes, by their places in the list. */
export interface Link {
  from: number
  to: number
  branch?: string
  back: boolean
}

const PAD = 12
const GAP_X = 48
const GAP_Y = 28
const BOX_HALF_HEIGHT = 20
const RADIUS = 8
/** The box round a decision's text, which its diamond is drawn to hold. */
const DECISION_TEXT_HEIGHT = 24
/** A decision's half-width, as a share of the box round its text. */
const DECISION_SPREAD = 0.8
/**
 * A decision's half-height. Its text's box fits inside the diamond while
 * (w / 2) / halfWidth + (h / 2) / halfHeight is at most 1; with the half-width a fixed share of
 * the box, that leaves the same height whatever the text: 32.
 */
const DECISION_HALF_HEIGHT = DECISION_TEXT_HEIGHT / 2 / (1 - 1 / (2 * DECISION_SPREAD))

/** A space-separated list's words. */
export const words = (list: string | undefined) => list?.split(/\s+/).filter(Boolean) ?? []

/** Lays out the nodes, in the order the FlowChart lists them; the first is the start. */
export function layOutFlow(items: FlowNodeItem[]): FlowLayout {
  const links = readLinks(items)
  markLoopsBack(items.length, links)
  const columns = findColumns(items.length, links)
  const rows = findRows(items, links, columns)
  const sizes = items.map(halfSize)
  const rowHeight = Math.max(...sizes.map((size) => 2 * size.halfHeight))
  const nodes = place(items, sizes, rowHeight, columns, rows, links)
  const routes = routeLinks(nodes, links, rowHeight + GAP_Y)
  const right = Math.max(routes.right, ...nodes.map((node) => node.x + node.halfWidth))
  const bottom = Math.max(routes.bottom, ...nodes.map((node) => node.y + node.halfHeight))
  return { nodes, links: routes.links, width: round(right + PAD), height: round(bottom + PAD) }
}

/** Every node's links, from its `to`, checking that each id is a node's. */
function readLinks(items: FlowNodeItem[]): Link[] {
  const index = new Map<string, number>()
  items.forEach((item, i) => {
    if (index.has(item.id)) throw new Error(`FlowChart: two FlowNodes have the id "${item.id}".`)
    index.set(item.id, i)
  })
  return items.flatMap((item, from) => {
    const targets = words(item.to)
    const branches = words(item.branches)
    if (branches.length > targets.length) {
      throw new Error(`FlowChart: "${item.id}" has more branches than links in its \`to\`.`)
    }
    const twice = targets.find((id, i) => targets.indexOf(id) !== i)
    if (twice) throw new Error(`FlowChart: "${item.id}" links to "${twice}" twice in its \`to\`.`)
    return targets.map((id, i) => {
      const to = index.get(id)
      if (to === undefined) {
        throw new Error(`FlowChart: "${item.id}" links to "${id}", which isn't a FlowNode's id.`)
      }
      return { from, to, branch: branches[i], back: false }
    })
  })
}

/**
 * Marks the links that loop back: those that go to a node still being walked from, walking the
 * links from the first node (and then from any node not reached yet).
 */
function markLoopsBack(count: number, links: Link[]): void {
  const walking = new Set<number>()
  const walked = new Set<number>()
  const walk = (node: number) => {
    walking.add(node)
    for (const link of links.filter((each) => each.from === node)) {
      if (walking.has(link.to)) link.back = true
      else if (!walked.has(link.to)) walk(link.to)
    }
    walking.delete(node)
    walked.add(node)
  }
  for (let node = 0; node < count; node++) if (!walked.has(node)) walk(node)
}

/** Each node's column: one more than the furthest of the nodes linking forward to it. */
function findColumns(count: number, links: Link[]): number[] {
  const columns: number[] = []
  const columnOf = (node: number): number => {
    columns[node] ??= Math.max(
      0,
      ...links
        .filter((link) => !link.back && link.to === node)
        .map((link) => columnOf(link.from) + 1),
    )
    return columns[node]
  }
  for (let node = 0; node < count; node++) columnOf(node)
  return columns
}

/**
 * Each node's row, a column at a time. A node with `row` keeps it. Any other sits in its nearest
 * parent's row, plus its place among that parent's forward links, or the next free row below.
 * Stops with a clear message when a `row` isn't a whole number from 0, or when two nodes are given
 * the same row in the same column.
 */
function findRows(items: FlowNodeItem[], links: Link[], columns: number[]): number[] {
  const rows: number[] = []
  const order = items.map((_, i) => i).sort((a, b) => columns[a] - columns[b] || a - b)
  const takenBy = (row: number, column: number) =>
    rows.findIndex((each, i) => each === row && columns[i] === column)
  for (const node of order) {
    const { id, row } = items[node]
    if (row === undefined) continue
    if (!/^\d+$/.test(String(row))) {
      throw new Error(
        `FlowChart: "${id}" has row="${row}"; give a whole number, from 0 at the top.`,
      )
    }
    const other = takenBy(Number(row), columns[node])
    if (other !== -1) {
      throw new Error(
        `FlowChart: "${items[other].id}" and "${id}" are both in row ${row} of the same column; give one of them another row.`,
      )
    }
    rows[node] = Number(row)
  }
  for (const node of order) {
    if (rows[node] !== undefined) continue
    // Its parent is the nearest node linking forward to it, so that a link skipping ahead
    // doesn't pull it off its row.
    const parentLink = links
      .filter((link) => !link.back && link.to === node)
      .sort((a, b) => columns[b.from] - columns[a.from])[0]
    let row = 0
    if (parentLink) {
      const siblings = links.filter((link) => !link.back && link.from === parentLink.from)
      row = rows[parentLink.from] + siblings.indexOf(parentLink)
    }
    while (takenBy(row, columns[node]) !== -1) row++
    rows[node] = row
  }
  return rows
}

/** A node's half-size, from its shape and label. */
function halfSize(item: FlowNodeItem): { halfWidth: number; halfHeight: number } {
  const text = textWidth(item.label)
  if (item.shape === 'decision') {
    return { halfWidth: DECISION_SPREAD * (text + FONT_SIZE), halfHeight: DECISION_HALF_HEIGHT }
  }
  const padding = item.shape === 'pill' ? BOX_HALF_HEIGHT : 16
  return { halfWidth: Math.max(32, text / 2 + padding), halfHeight: BOX_HALF_HEIGHT }
}

/**
 * Puts each node in its column and row, centred in a grid of the widest nodes and rows
 * `rowHeight` tall. The gaps between columns widen where their links need more room.
 */
function place(
  items: FlowNodeItem[],
  sizes: { halfWidth: number; halfHeight: number }[],
  rowHeight: number,
  columns: number[],
  rows: number[],
  links: Link[],
): PlacedNode[] {
  const columnCount = Math.max(...columns) + 1
  const columnWidths = Array.from({ length: columnCount }, (_, column) =>
    Math.max(...sizes.filter((_, i) => columns[i] === column).map((size) => 2 * size.halfWidth)),
  )
  const cells = items.map((item, i) => ({ item, column: columns[i], row: rows[i] }))
  const room = roomBefore(cells, links, columnCount)
  const lefts = [Math.max(PAD, room[0])]
  for (let column = 1; column < columnCount; column++) {
    const gap = Math.max(GAP_X, room[column])
    lefts.push(lefts[column - 1] + columnWidths[column - 1] + gap)
  }
  return items.map((item, i) => {
    const { halfWidth, halfHeight } = sizes[i]
    const x = round(lefts[columns[i]] + columnWidths[columns[i]] / 2)
    const y = round(PAD + rows[i] * (rowHeight + GAP_Y) + rowHeight / 2)
    return {
      item,
      column: columns[i],
      row: rows[i],
      x,
      y,
      halfWidth,
      halfHeight,
      outline: outline(item.shape ?? 'box', x, y, halfWidth, halfHeight),
      reach: reachOf(item.shape ?? 'box', halfWidth, halfHeight),
    }
  })
}

/** How far from a node's centre a link may meet its bottom (PlacedNode). */
function reachOf(shape: FlowShape, halfWidth: number, halfHeight: number): number {
  if (shape === 'decision') return halfWidth / 2
  return halfWidth - (shape === 'pill' ? halfHeight : RADIUS)
}

/** A node's outline as a path: a diamond, or a rounded box (a pill is rounded all the way). */
function outline(shape: FlowShape, x: number, y: number, hw: number, hh: number): string {
  if (shape === 'decision') {
    return `M${round(x)} ${round(y - hh)}L${round(x + hw)} ${round(y)}L${round(x)} ${round(y + hh)}L${round(x - hw)} ${round(y)}Z`
  }
  const r = shape === 'pill' ? hh : RADIUS
  const [left, right, top, bottom] = [x - hw, x + hw, y - hh, y + hh].map(round)
  const corner = (toX: number, toY: number) => `A${r} ${r} 0 0 1 ${toX} ${toY}`
  return (
    `M${round(left + r)} ${top}H${round(right - r)}${corner(right, top + r)}` +
    `V${round(bottom - r)}${corner(round(right - r), bottom)}` +
    `H${round(left + r)}${corner(left, round(bottom - r))}` +
    `V${round(top + r)}${corner(round(left + r), top)}Z`
  )
}
