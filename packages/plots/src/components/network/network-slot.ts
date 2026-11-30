import type { VNode } from 'vue'
import { readChildren } from '../../shared/child-slot'
import type { NetworkLayerItem } from '../../shared/network-layout'
import NetworkLayer from './NetworkLayer.vue'

/** A NetworkLayer read from its vnode's props, in a .vue file. */
function vnodeLayer(vnode: VNode): NetworkLayerItem {
  const props = vnode.props ?? {}
  return { name: String(props.name), size: Number(props.size), hue: props.hue }
}

/**
 * Reads the layers out of a Network's slot, in order. Stops with a clear message when the slot
 * holds anything but NetworkLayers.
 */
export function readSlotLayers(vnodes: VNode[]): NetworkLayerItem[] {
  return readChildren(vnodes, {
    group: 'Network',
    children: [NetworkLayer],
    childNames: 'NetworkLayers',
    tag: 'rkui-plot-network-layer',
    fromVnode: vnodeLayer,
  })
}
