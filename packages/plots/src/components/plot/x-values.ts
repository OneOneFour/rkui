/**
 * A Plot's one x axis. Its layers are placed in steps: a layer with a value per step puts value i
 * at step i. On a number axis, step i is the number `x-start + i × x-step`, and every other x a
 * page writes is a number on that axis: a PlotPoints' `x`, a PlotHistogram's values and bins, a
 * PlotMarker's and a PlotNote's `x`. They are turned into steps here, as the Plot reads its slot,
 * so that everything after works in steps. On a date or names axis, a marker's and a note's `x`
 * is a step's index, and there are no numbers for points or a histogram to sit at.
 */
import { stepOf, valueOf, type XAxis } from '../../shared/x-axis'
import { dataExtent, hasXValues, LAYER_NAMES, type Layer, type NoteItem } from './layer-items'

/** An x the page wrote, as a step on `axis`: turned from a number on a number axis. */
export function asStep(axis: XAxis, x: number): number {
  return axis.kind === 'number' ? stepOf(axis, x) : x
}

/** A step on `axis` as the page would write it: a number on a number axis. */
export function asWritten(axis: XAxis, step: number): number {
  return axis.kind === 'number' ? Number(valueOf(axis, step).toPrecision(12)) : step
}

/**
 * Stops with a clear message when PlotPoints or a PlotHistogram are on an axis of dates or names,
 * which has no numbers for their x values.
 */
export function checkAxisKind(layers: Layer[], axis: XAxis): void {
  const layer = layers.find(hasXValues)
  if (!layer || axis.kind === 'number') return
  const prop = axis.kind === 'names' ? '`x-names`' : '`start`'
  throw new Error(
    `Plot: the marks of a ${LAYER_NAMES[layer.kind]} sit at numbers on the x axis, so its Plot's x axis is numbers (\`x-start\`, \`x-step\`), not ${axis.kind === 'names' ? 'names' : 'dates'}: leave out ${prop}.`,
  )
}

/** The layers with every x the page wrote, of points and markers, as a step on `axis`. */
export function layersOnSteps(layers: Layer[], axis: XAxis): Layer[] {
  if (axis.kind !== 'number') return layers
  return layers.map((layer) => {
    if (layer.kind === 'marker') return { ...layer, x: asStep(axis, layer.x) }
    if (layer.kind !== 'points') return layer
    return { ...layer, x: layer.x.map((x) => (x === null ? null : asStep(axis, x))) }
  })
}

/** `note` with its `x` as a step on `axis`. */
export function noteOnSteps(note: NoteItem, axis: XAxis): NoteItem {
  return { ...note, x: asStep(axis, note.x) }
}

/**
 * Stops with a clear message when a PlotMarker is outside the layers' data along the x axis
 * (`dataExtent`), written in the page's numbers.
 */
export function checkMarkers(layers: Layer[], axis: XAxis): void {
  const [low, high] = dataExtent(layers)
  const near = (high - low) * 1e-9
  for (const layer of layers) {
    if (layer.kind !== 'marker' || (layer.x >= low - near && layer.x <= high + near)) continue
    const [from, to] = [asWritten(axis, low), asWritten(axis, high)].sort((a, b) => a - b)
    const what = axis.kind === 'number' ? 'a number on the x axis' : 'a step on the x axis'
    throw new Error(
      `PlotMarker's \`x\` is ${what}, from ${from} to ${to}, where its data runs; not ${asWritten(axis, layer.x)}.`,
    )
  }
}
