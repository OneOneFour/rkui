import type { VNode } from 'vue'
import { readChildren } from '../../shared/child-slot'
import type { XAxis } from '../../shared/x-axis'
import { binHistograms, binReadout } from './histogram-bins'
import {
  checkLayers,
  checkReadout,
  isLayer,
  type Layer,
  type NoteItem,
  type PlotItem,
  type ReadoutLayer,
} from './layer-items'
import PlotArea from './PlotArea.vue'
import PlotBand from './PlotBand.vue'
import PlotColumns from './PlotColumns.vue'
import PlotFan from './PlotFan.vue'
import PlotHistogram from './PlotHistogram.vue'
import PlotLine from './PlotLine.vue'
import PlotMarker from './PlotMarker.vue'
import PlotNote from './PlotNote.vue'
import PlotPoints from './PlotPoints.vue'
import PlotReadout from './PlotReadout.vue'
import PlotWhisker from './PlotWhisker.vue'
import { checkAxisKind, checkMarkers, layersOnSteps, noteOnSteps } from './x-values'

/** Whether a boolean prop is set: written bare in a .vue file, it arrives as ''. */
function isSet(value: unknown): boolean {
  return value === '' || value === true || value === 'true'
}

/** A layer, the readout or a note, read from its vnode's props and a note's slot, in .vue. */
function vnodeLayer(vnode: VNode): PlotItem {
  const props = vnode.props ?? {}
  const { label, hue } = props
  if (vnode.type === PlotLine) {
    const { values, curve } = props
    return { kind: 'line', values, label, hue, curve, dot: isSet(props.dot) }
  }
  if (vnode.type === PlotBand) return { kind: 'band', low: props.low, high: props.high, label }
  if (vnode.type === PlotFan) {
    return { kind: 'fan', bands: props.bands, median: props.median, label, hue }
  }
  if (vnode.type === PlotWhisker) {
    return { kind: 'whisker', low: props.low, high: props.high, mid: props.mid, label, hue }
  }
  if (vnode.type === PlotColumns) {
    const { values, pattern } = props
    return { kind: 'columns', values, label, hue, pattern, raised: isSet(props.raised) }
  }
  if (vnode.type === PlotArea) {
    const { values, curve, pattern } = props
    return { kind: 'area', values, label, hue, curve, pattern }
  }
  if (vnode.type === PlotPoints) {
    return { kind: 'points', x: props.x, y: props.y, size: props.size, label, hue }
  }
  if (vnode.type === PlotHistogram) {
    const { values, pattern } = props
    const binWidth = props['bin-width'] ?? props.binWidth
    const binStart = props['bin-start'] ?? props.binStart
    return {
      kind: 'histogram',
      values,
      label,
      hue,
      pattern,
      dots: isSet(props.dots),
      raised: isSet(props.raised),
      binWidth,
      binStart,
    }
  }
  if (vnode.type === PlotNote) {
    const slots = vnode.children as { default?: () => VNode[] } | null
    return { kind: 'note', x: props.x, y: props.y, content: slots?.default, after: 0 }
  }
  if (vnode.type === PlotReadout) {
    return { kind: 'readout', label, lines: props.lines, start: props.start }
  }
  return { kind: 'marker', x: props.x, label }
}

/**
 * Everything in a Plot's slot, in order, with each label as text (Astro hands on `label={2025}` as
 * a number), and each note's slot. Stops with a clear message when the slot holds anything else,
 * or nothing at all.
 */
function readSlot(vnodes: VNode[]): PlotItem[] {
  return readChildren(vnodes, {
    group: 'Plot',
    children: [
      PlotLine,
      PlotBand,
      PlotFan,
      PlotWhisker,
      PlotMarker,
      PlotColumns,
      PlotArea,
      PlotPoints,
      PlotHistogram,
      PlotReadout,
      PlotNote,
    ],
    childNames:
      'its layers (PlotLine, PlotBand, PlotFan, PlotWhisker, PlotMarker, PlotColumns, PlotArea, PlotPoints or PlotHistogram), a PlotReadout and PlotNotes',
    tag: 'rkui-plot-layer',
    fromVnode: vnodeLayer,
    withHtml: (item, html) => (item.kind === 'note' ? { ...item, html } : item),
  }).map((item) =>
    item.kind === 'note' || item.label === undefined
      ? item
      : { ...item, label: String(item.label) },
  )
}

/** Stops with a clear message when a PlotNote has nothing in its slot to show. */
function checkNoteText(note: NoteItem): void {
  // An empty slot rendered by Astro is only Vue's comments round where its content would be.
  const html = note.html?.replaceAll(/<!--[\s\S]*?-->/g, '').trim()
  if (!note.content && !html) {
    throw new Error(
      `PlotNote at x ${note.x}, y ${note.y} is empty: put what it says in its slot, <PlotNote :x="12" :y="30">A heatwave</PlotNote>.`,
    )
  }
}

/**
 * Reads a Plot's slot: its layers, in order, its PlotReadout, undefined when it has none, and its
 * PlotNotes, each with how many layers come before it, with every x in steps on `axis`
 * (x-values.ts) and its PlotHistograms counted into their bins (histogram-bins.ts). `locale`
 * writes a histogram's readout. Stops with a clear message when the slot holds anything else, no
 * layers at all, a layer without the data it needs, points or a histogram on an axis of dates or
 * names, a marker outside the data, more than one PlotReadout, one without what it needs, or an
 * empty PlotNote.
 */
export function readPlotSlot(
  vnodes: VNode[],
  locale: string,
  axis: XAxis,
): {
  layers: Layer[]
  readout?: ReadoutLayer
  notes: NoteItem[]
} {
  const items = readSlot(vnodes)
  const read = items.filter(isLayer)
  if (!read.length) {
    throw new Error(
      'Plot has no layers to draw: put a PlotLine, PlotBand, PlotFan, PlotWhisker, PlotMarker, PlotColumns, PlotArea, PlotPoints or PlotHistogram in it. A PlotNote or PlotReadout points at a layer, so it needs one.',
    )
  }
  checkLayers(read)
  checkAxisKind(read, axis)
  const onSteps = layersOnSteps(read, axis)
  const { layers, bins } =
    axis.kind === 'number' ? binHistograms(onSteps, axis) : { layers: onSteps, bins: undefined }
  checkMarkers(layers, axis)
  const readouts = items.filter((item): item is ReadoutLayer => item.kind === 'readout')
  if (readouts.length) checkReadout(readouts, layers)
  const readout = readouts[0] && bins ? binReadout(readouts[0], layers, bins, locale) : readouts[0]
  const notes = items.flatMap((item, i) =>
    item.kind === 'note' ? [{ ...item, after: items.slice(0, i).filter(isLayer).length }] : [],
  )
  notes.forEach(checkNoteText)
  return { layers, readout, notes: notes.map((note) => noteOnSteps(note, axis)) }
}
