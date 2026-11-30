/**
 * A Plot's PlotHistograms share one set of bins, worked out from all their values together
 * (shared/bins.ts), on the Plot's x axis of numbers: each bin runs between two numbers on it, as
 * its steps do, and the bars and dots are placed in the bins as columns are in the steps. A
 * PlotReadout stops at each bin, and one with no `lines` gets each bin's range and counts.
 */
import { binEdges, countBins, makeBins, type Bins } from '../../shared/bins'
import { numberWriter } from '../../shared/scale'
import { isValue } from '../../shared/values'
import { stepOf, type NumberAxis } from '../../shared/x-axis'
import type { HistogramLayer, Layer, ReadoutLayer } from './layer-items'

/** The one value the layers that set `prop` give it; undefined when none does. */
function sharedSetting(histograms: HistogramLayer[], prop: 'binWidth' | 'binStart') {
  const set = [...new Set(histograms.flatMap((layer) => layer[prop] ?? []))]
  if (set.length > 1) {
    const name = prop === 'binWidth' ? 'bin-width' : 'bin-start'
    throw new Error(
      `Plot: its PlotHistograms share their bins, so they take one \`${name}\`; they have ${set.join(' and ')}. Set it on one of them, or give each the same.`,
    )
  }
  return set[0]
}

/**
 * The layers with each PlotHistogram's `counts`, and its bins' first `edge` and `run` in steps on
 * `axis`, and the bins they share; the layers as they are, with no bins, in a Plot with no
 * PlotHistograms. Stops with a clear message when they set different bins, or have no values
 * between them.
 */
export function binHistograms(layers: Layer[], axis: NumberAxis): { layers: Layer[]; bins?: Bins } {
  const histograms = layers.filter((layer): layer is HistogramLayer => layer.kind === 'histogram')
  if (!histograms.length) return { layers }
  const values = histograms.flatMap((layer) => layer.values.filter(isValue))
  if (!values.length) {
    throw new Error('Plot: its PlotHistograms have no values to count, only nulls or nothing.')
  }
  const bins = makeBins(
    values,
    sharedSetting(histograms, 'binWidth'),
    sharedSetting(histograms, 'binStart'),
  )
  const edge = stepOf(axis, bins.start)
  const run = bins.width / axis.step
  const counted = layers.map((layer) =>
    layer.kind === 'histogram'
      ? { ...layer, counts: countBins(layer.values, bins), edge, run }
      : layer,
  )
  return { layers: counted, bins }
}

/**
 * `readout` stopping at each bin's middle, with its `lines`, or, when it has none, a line for each
 * bin: its edges and how many values it holds, after each histogram's label when there are
 * several, as '190 to 195: 12' or '190 to 195: Adelie 12, Gentoo 3'. `locale` writes the numbers.
 */
export function binReadout(
  readout: ReadoutLayer,
  layers: Layer[],
  bins: Bins,
  locale: string,
): ReadoutLayer {
  const histograms = layers.filter((layer): layer is HistogramLayer => layer.kind === 'histogram')
  const { edge = 0, run = 1 } = histograms[0]
  const stopped = { ...readout, stops: { first: edge + run / 2, apart: run } }
  if (readout.lines !== undefined) return stopped
  const write = numberWriter({ locale, format: { useGrouping: 'min2' } })
  const lines = Array.from({ length: bins.count }, (_, i) => {
    const [low, high] = binEdges(bins, i).map(write)
    const counts = histograms.map((layer) => write(layer.counts?.[i] ?? 0))
    const each =
      histograms.length === 1
        ? counts[0]
        : counts
            .map((count, k) => `${histograms[k].label ?? `Series ${k + 1}`} ${count}`)
            .join(', ')
    return `${low} to ${high}: ${each}`
  })
  return { ...stopped, lines }
}
