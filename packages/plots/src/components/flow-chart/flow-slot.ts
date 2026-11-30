import type { VNode } from 'vue'
import { slotText } from '@oneonefour/rkui/shared/slot-html.ts'
import { readChildren } from '../../shared/child-slot'
import type { FlowNodeItem } from '../../shared/flow-layout'
import FlowNode from './FlowNode.vue'

/** A FlowNode's slot, as its vnode holds it. */
interface NodeSlots {
  default?: () => VNode[]
}

/** A FlowNode read from its vnode in a .vue file: its props, and its slot's text as its label. */
function vnodeNode(vnode: VNode): FlowNodeItem {
  const props = vnode.props ?? {}
  const slots = (vnode.children ?? {}) as NodeSlots
  return {
    id: String(props.id),
    label: slotText(slots.default?.() ?? []),
    shape: props.shape,
    hue: props.hue,
    to: props.to,
    branches: props.branches,
    // A boolean prop written with no value, `<FlowNode slow>`, is an empty string in the vnode.
    slow: props.slow === '' || Boolean(props.slow),
    row: props.row,
  }
}

/**
 * Reads the nodes out of a FlowChart's slot, in order, with each label's white space tidied.
 * Stops with a clear message when the slot holds anything but FlowNodes.
 */
export function readSlotNodes(vnodes: VNode[]): FlowNodeItem[] {
  return readChildren(vnodes, {
    group: 'FlowChart',
    children: [FlowNode],
    childNames: 'FlowNodes',
    tag: 'rkui-plot-flow-node',
    fromVnode: vnodeNode,
  }).map((node) => ({ ...node, label: node.label.replace(/\s+/g, ' ').trim() }))
}
