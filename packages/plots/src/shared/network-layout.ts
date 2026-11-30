/**
 * A network diagram's layout: its layers in columns, left to right, each layer's nodes in a column
 * centred on the tallest, and a straight link from every node to every node in the next layer,
 * for Network.vue to draw. Sizes are in SVG units, a pixel at 16px to the rem.
 */
import type { HueOrHex } from '@oneonefour/rkui/shared/hues.ts'

/** One layer, as a NetworkLayer gives it. */
export interface NetworkLayerItem {
  name: string
  size: number
  hue?: HueOrHex
}

/** A node in place: its id (layer and place, '1-2'), its centre and its accessible name. */
export interface NetworkNode {
  id: string
  x: number
  y: number
  label: string
}

export interface NetworkLink {
  from: string
  to: string
  /** The layer it leaves from, which sets when its pulse travels. */
  layer: number
  path: string
}

export interface NetworkLayout {
  layers: { item: NetworkLayerItem; x: number; nodes: NetworkNode[] }[]
  links: NetworkLink[]
  /** Where the layers' names sit, under the nodes. */
  namesY: number
  width: number
  height: number
}

export const NODE_RADIUS = 15
const LAYER_GAP = 120
const NODE_GAP = 56
const MARGIN_X = 48
const MARGIN_TOP = 24
const NAMES_GAP = 36

/** Lays out the layers, in the order the Network lists them; the first is the input. */
export function layOutNetwork(items: NetworkLayerItem[]): NetworkLayout {
  if (items.length < 2) {
    throw new Error(
      'Network needs at least two NetworkLayers, so that its pulses have somewhere to go.',
    )
  }
  const sizes = items.map((item) => {
    const size = Number(item.size)
    if (!Number.isInteger(size) || size < 1) {
      throw new Error(`Network: the layer "${item.name}" needs a size of 1 or more nodes.`)
    }
    return size
  })
  const tallest = Math.max(...sizes)
  const middle = MARGIN_TOP + NODE_RADIUS + ((tallest - 1) * NODE_GAP) / 2
  const layers = items.map((item, l) => ({
    item,
    x: MARGIN_X + l * LAYER_GAP,
    nodes: Array.from({ length: sizes[l] }, (_, n) => ({
      id: `${l}-${n}`,
      x: MARGIN_X + l * LAYER_GAP,
      y: middle + (n - (sizes[l] - 1) / 2) * NODE_GAP,
      label: `${item.name}, node ${n + 1} of ${sizes[l]}`,
    })),
  }))
  const links = layers.slice(0, -1).flatMap((layer, l) =>
    layer.nodes.flatMap((from) =>
      layers[l + 1].nodes.map((to) => ({
        from: from.id,
        to: to.id,
        layer: l,
        path: `M${from.x} ${from.y}L${to.x} ${to.y}`,
      })),
    ),
  )
  const namesY = MARGIN_TOP + (tallest - 1) * NODE_GAP + 2 * NODE_RADIUS + NAMES_GAP / 2
  return {
    layers,
    links,
    namesY,
    width: 2 * MARGIN_X + (items.length - 1) * LAYER_GAP,
    height: namesY + NAMES_GAP / 2,
  }
}
