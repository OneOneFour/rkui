/**
 * A flow chart's links in place, for flow-layout.ts to hand to FlowChart.vue: the route each link
 * takes between the placed nodes, drawn as a line and an arrowhead, and where its branch label
 * sits.
 *
 * - **Forward links** run right, bending once in the middle of the gap between two columns; one
 *   that would cross a node runs in the gutter under its row. A decision's branch to another row
 *   leaves from its top or bottom corner, when nothing sits in the way.
 * - **Links back** to an earlier column run under every row and every gutter, each in a lane of
 *   its own. One leaves from its node's bottom and arrives in its target's, unless a node sits
 *   below in that column: then it leaves from the node's right and arrives in the target's left,
 *   running down or up beside the column. The same goes where a decision's branch leaves from its
 *   bottom corner.
 * - **Branch labels** sit where nothing else can: near the start of a link that runs straight or
 *   from a decision's corner, just before the arrowhead of one that bends, and beside the line
 *   down of one that goes back. The gaps between columns widen to hold them (`roomBefore`).
 */
import { ARROW_LENGTH, arrowhead } from './diagram-arrow'
import { FONT_SIZE, textWidth } from './diagram-text'
import type { BranchLabel, GridNode, Link, PlacedLink, PlacedNode } from './flow-layout'
import { round } from './round'

type Point = [number, number]

/**
 * How a link runs: along its row, from a decision's top or bottom corner, bending once in a gap,
 * along the gutter under its row, or back under every row.
 */
type RouteShape = 'straight' | 'corner' | 'bend' | 'gutter' | 'back'

const LANE_GAP = 14
/** How far from its column a link back runs beside it: a quarter of the narrowest gap. */
const SIDE = 12
/** The space between a branch label and its line, or an arrowhead. */
const LABEL_GAP = 6

/** Whether no node sits in `row` from `fromColumn` to `toColumn`. */
function rowFree(cells: GridNode[], row: number, fromColumn: number, toColumn: number): boolean {
  return !cells.some(
    (cell) => cell.row === row && cell.column >= fromColumn && cell.column <= toColumn,
  )
}

/** Whether no node sits in `column` between the rows `from` and `to`, leaving those two out. */
function columnFree(cells: GridNode[], column: number, from: number, to: number): boolean {
  const [top, bottom] = from < to ? [from, to] : [to, from]
  return !cells.some((cell) => cell.column === column && cell.row > top && cell.row < bottom)
}

/**
 * Whether a node's bottom is taken, so that its links back run beside its column instead: by a
 * node below it in the column, or by a decision's branch leaving from its bottom corner.
 */
function bottomTaken(cells: GridNode[], links: Link[], cell: GridNode): boolean {
  const index = cells.indexOf(cell)
  const below = (other: GridNode) => other.column === cell.column && other.row > cell.row
  const downCorner = (link: Link) =>
    !link.back &&
    link.from === index &&
    cells[link.to].row > cell.row &&
    forwardShape(cells, cell, cells[link.to]) === 'corner'
  return cells.some(below) || links.some(downCorner)
}

/** How a forward link from `a` to `b` runs, from where the nodes sit. */
function forwardShape(cells: GridNode[], a: GridNode, b: GridNode): RouteShape {
  const between = [a.column + 1, b.column - 1] as const
  if (
    a.item.shape === 'decision' &&
    a.row !== b.row &&
    rowFree(cells, b.row, a.column, b.column - 1) &&
    columnFree(cells, a.column, a.row, b.row)
  ) {
    return 'corner'
  }
  if (a.row === b.row && rowFree(cells, a.row, ...between)) return 'straight'
  if (rowFree(cells, b.row, ...between) || rowFree(cells, a.row, ...between)) return 'bend'
  return 'gutter'
}

/**
 * The least room each column needs before it, for the links beside it and the branch labels in
 * the gap; 0 where they need none. Before the first column that is the margin, which a link back
 * running up beside it needs. A label beside a bend, or beside a link back's line down, fits in
 * its half of the gap, clear of the links that bend in the middle.
 */
export function roomBefore(cells: GridNode[], links: Link[], columnCount: number): number[] {
  const room = Array.from({ length: columnCount }, () => 0)
  const need = (column: number, width: number) => {
    if (column < columnCount) room[column] = Math.max(room[column], width)
  }
  for (const link of links) {
    const a = cells[link.from]
    const b = cells[link.to]
    if (link.back && b.column === 0 && bottomTaken(cells, links, b)) need(0, 2 * SIDE)
    if (!link.branch) continue
    const width = textWidth(link.branch)
    if (link.back) {
      if (bottomTaken(cells, links, a)) need(a.column + 1, 2 * (SIDE + width + 2 * LABEL_GAP))
      continue
    }
    const shape = forwardShape(cells, a, b)
    if (shape === 'straight' || shape === 'corner') need(a.column + 1, width + 2 * ARROW_LENGTH + 8)
    else need(b.column, 2 * (width + ARROW_LENGTH + 2 * LABEL_GAP))
  }
  return room
}

/**
 * Routes every link between the placed nodes, and says how far right and down the links and
 * their labels reach. `rowPitch` is how far apart the rows' centres are, so that a gutter runs
 * halfway between two rows.
 */
export function routeLinks(
  nodes: PlacedNode[],
  links: Link[],
  rowPitch: number,
): { links: PlacedLink[]; right: number; bottom: number } {
  const routes = new Map<Link, { shape: RouteShape; points: Point[] }>()
  for (const link of links.filter((each) => !each.back)) {
    const [a, b] = [nodes[link.from], nodes[link.to]]
    const shape = forwardShape(nodes, a, b)
    routes.set(link, { shape, points: forwardRoute(nodes, a, b, shape, rowPitch) })
  }
  // The lanes start under everything else: the rows, and any gutter under the bottom row.
  const floor = Math.max(
    ...nodes.map((node) => node.y + node.halfHeight),
    ...[...routes.values()].flatMap((route) => route.points.map(([, y]) => y)),
  )
  for (const [link, points] of backRoutes(nodes, links, floor)) {
    routes.set(link, { shape: 'back', points })
  }
  let right = 0
  let bottom = 0
  const include = (x: number, y: number) => {
    right = Math.max(right, x)
    bottom = Math.max(bottom, y)
  }
  const placed = links.map((link) => {
    // Every link has its route by now.
    const { shape, points } = routes.get(link)!
    const branch = link.branch
      ? branchLabel(link.branch, points, shape, nodes[link.from])
      : undefined
    for (const [x, y] of points) include(x, y)
    if (branch) {
      include(branch.anchor === 'start' ? branch.x + textWidth(branch.text) : branch.x, branch.y)
    }
    return { from: nodes[link.from].item.id, to: nodes[link.to].item.id, ...arrow(points), branch }
  })
  return { links: placed, right, bottom }
}

/** The left and right edges of a column's widest node. */
function columnEdges(nodes: PlacedNode[], column: number): { left: number; right: number } {
  const inColumn = nodes.filter((node) => node.column === column)
  return {
    left: Math.min(...inColumn.map((node) => node.x - node.halfWidth)),
    right: Math.max(...inColumn.map((node) => node.x + node.halfWidth)),
  }
}

/** The middle of the gap after a column, where forward links bend. */
function gapMiddle(nodes: PlacedNode[], column: number): number {
  return (columnEdges(nodes, column).right + columnEdges(nodes, column + 1).left) / 2
}

/**
 * A forward link's route, by its shape: straight along a row; from a decision's corner, down or
 * up to the target's row; bending once in the gap after its start or before its end, whichever
 * doesn't cross a node; or in the gutter under its start's row.
 */
function forwardRoute(
  nodes: PlacedNode[],
  a: PlacedNode,
  b: PlacedNode,
  shape: RouteShape,
  rowPitch: number,
): Point[] {
  const start: Point = [a.x + a.halfWidth, a.y]
  const end: Point = [b.x - b.halfWidth, b.y]
  if (shape === 'corner') {
    const corner = a.y + Math.sign(b.y - a.y) * a.halfHeight
    return [[a.x, corner], [a.x, b.y], end]
  }
  if (shape === 'straight') return [start, end]
  const [first, last] = [gapMiddle(nodes, a.column), gapMiddle(nodes, b.column - 1)]
  if (shape === 'bend') {
    const bend = rowFree(nodes, b.row, a.column + 1, b.column - 1) ? first : last
    return [start, [bend, a.y], [bend, b.y], end]
  }
  const gutter = a.y + rowPitch / 2
  return [start, [first, a.y], [first, gutter], [last, gutter], [last, b.y], end]
}

/**
 * The routes of the links back, each along a lane under `floor`: the shortest link takes the
 * lane nearest the rows. A link leaves down from its node's bottom and arrives up into its
 * target's. Where a node sits below, it runs beside the column instead, a little way into the
 * gap: leaving from the node's right, arriving in the target's left. Where a node has several
 * links at its bottom, they sit side by side within its width, ordered so that none crosses
 * another's lane: the further out a link's lane, the further right it leaves and the further left
 * it arrives.
 */
function backRoutes(nodes: PlacedNode[], links: Link[], floor: number): Map<Link, Point[]> {
  const span = (link: Link) => Math.abs(nodes[link.from].x - nodes[link.to].x)
  const backs = links.filter((link) => link.back).sort((a, b) => span(a) - span(b))
  /**
   * How far right of its node's centre a link leaves (or, with `arriving`, arrives): its place
   * among the node's links back that way, spread round the centre, or kept to one side when links
   * also go the other way. They sit LANE_GAP apart, or closer where that would take the outermost
   * past the node's reach.
   */
  const offset = (link: Link, arriving: boolean) => {
    const end = arriving ? link.to : link.from
    const node = nodes[end]
    const same = backs.filter((each) => (arriving ? each.to : each.from) === end)
    const other = backs.some((each) => (arriving ? each.from : each.to) === end)
    const outermost = other ? same.length - 0.5 : (same.length - 1) / 2
    const step = outermost ? Math.min(LANE_GAP, node.reach / outermost) : LANE_GAP
    const place = same.indexOf(link)
    const way = arriving ? -1 : 1
    return way * step * (other ? place + 0.5 : place - (same.length - 1) / 2)
  }
  const routes = new Map<Link, Point[]>()
  backs.forEach((link, lane) => {
    const laneY = floor + LANE_GAP * (lane + 1)
    const a = nodes[link.from]
    const b = nodes[link.to]
    const leave: Point[] = bottomTaken(nodes, links, a)
      ? [[a.x + a.halfWidth, a.y], ...beside(columnEdges(nodes, a.column).right + SIDE, a.y, laneY)]
      : beside(a.x + offset(link, false), bottomAt(a, offset(link, false)), laneY)
    const arrive: Point[] = bottomTaken(nodes, links, b)
      ? [...beside(columnEdges(nodes, b.column).left - SIDE, laneY, b.y), [b.x - b.halfWidth, b.y]]
      : beside(b.x + offset(link, true), laneY, bottomAt(b, offset(link, true)))
    routes.set(link, [...leave, ...arrive])
  })
  return routes
}

/** A line straight down or up at `x`, from `from` to `to`. */
function beside(x: number, from: number, to: number): Point[] {
  return [
    [x, from],
    [x, to],
  ]
}

/** Where a node's bottom edge is, `dx` from its centre: a diamond's slopes up to its corners. */
function bottomAt(node: PlacedNode, dx: number): number {
  if (node.item.shape !== 'decision') return node.y + node.halfHeight
  return node.y + node.halfHeight * (1 - Math.abs(dx) / node.halfWidth)
}

/**
 * A link's line and arrowhead, from its route's corners. The line stops at the arrowhead's base,
 * so it doesn't show past the arrowhead's point.
 */
function arrow(points: Point[]): { path: string; head: string } {
  const tip = points[points.length - 1]
  const [fromX, fromY] = points[points.length - 2]
  const dx = Math.sign(tip[0] - fromX)
  const dy = Math.sign(tip[1] - fromY)
  const base: Point = [tip[0] - dx * ARROW_LENGTH, tip[1] - dy * ARROW_LENGTH]
  const line: Point[] = [...points.slice(0, -1), base]
  const path = line.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x)} ${round(y)}`).join('')
  return { path, head: arrowhead(tip, dx, dy) }
}

/**
 * A branch's label, above its link's last stretch, which runs sideways into the target's left
 * edge. On a link that runs straight or from a decision's corner, it sits at the start of that
 * stretch, so that branches sharing a line from a decision have one each; on one that bends, it
 * ends just before the arrowhead, clear of the bend. A link back is labelled beside its line
 * down, just below where that turns down, on the side away from its node's centre.
 */
function branchLabel(
  text: string,
  points: Point[],
  shape: RouteShape,
  from: PlacedNode,
): BranchLabel {
  if (shape === 'back') {
    const [x, y] = points[0][0] === points[1][0] ? points[0] : points[1]
    const left = x < from.x
    const anchor = left ? 'end' : 'start'
    const labelX = left ? x - LABEL_GAP : x + LABEL_GAP
    return { text, x: round(labelX), y: round(y + FONT_SIZE + 2), anchor }
  }
  if (shape === 'bend' || shape === 'gutter') {
    const [x, y] = points[points.length - 1]
    return { text, x: round(x - ARROW_LENGTH - LABEL_GAP), y: round(y - LABEL_GAP), anchor: 'end' }
  }
  const [x, y] = points[points.length - 2]
  return { text, x: round(x + LABEL_GAP), y: round(y - LABEL_GAP), anchor: 'start' }
}
