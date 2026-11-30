/**
 * How tangled a graph's layout is, for graph-layout.ts to choose between layouts by: how many
 * times its edges cross, and how many times one passes through a node it doesn't join. Edges are
 * drawn here as straight lines between the nodes' centres.
 */

type Point = { x: number; y: number }

/** A node's centre and half-width: a circle's radius, or more for a pill. */
type Spot = Point & { halfWidth: number }

/** How far beyond a node's half-width an edge counts as passing through it. */
const CLEARANCE = 6

/** Which side of the line from `a` to `b` the point `c` is on: 1, -1, or 0 when it is on the line. */
function side(a: Point, b: Point, c: Point): number {
  return Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x))
}

/** Whether the line from `a` to `b` crosses the line from `c` to `d`, each end on the other's far side. */
function cross(a: Point, b: Point, c: Point, d: Point): boolean {
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0
}

/**
 * The crossings between `edges`, each a pair of places in `points`. Two edges that share a node
 * never count.
 */
export function countCrossings(points: Point[], edges: [number, number][]): number {
  let count = 0
  edges.forEach(([a, b], i) => {
    for (const [c, d] of edges.slice(i + 1)) {
      if (a === c || a === d || b === c || b === d) continue
      if (cross(points[a], points[b], points[c], points[d])) count++
    }
  })
  return count
}

/**
 * The times one of `edges` passes through a node in `spots` that it doesn't join: nearer the
 * node's centre than its half-width and CLEARANCE.
 */
export function countThroughNodes(spots: Spot[], edges: [number, number][]): number {
  let count = 0
  for (const [a, b] of edges) {
    spots.forEach((spot, i) => {
      if (i === a || i === b) return
      if (distance(spot, spots[a], spots[b]) < spot.halfWidth + CLEARANCE) count++
    })
  }
  return count
}

/** How far the point `p` is from the nearest point on the line from `a` to `b`. */
function distance(p: Point, a: Point, b: Point): number {
  const [dx, dy] = [b.x - a.x, b.y - a.y]
  const lengthSquared = dx * dx + dy * dy
  const along = lengthSquared ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared : 0
  const t = Math.max(0, Math.min(1, along))
  const [ex, ey] = [p.x - a.x - t * dx, p.y - a.y - t * dy]
  return Math.sqrt(ex * ex + ey * ey)
}
