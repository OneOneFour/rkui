/**
 * The colours a drawing's series take: each one's own `hue`, or else the next of the series
 * colours, `--rkui-plot-1` to `--rkui-plot-8` (tokens/plots.css), in turn.
 */
import { hueVars, type Hue, type HueOrHex } from '@oneonefour/rkui/shared/hues.ts'
import { patternInk, type Pattern } from '@oneonefour/rkui/shared/patterns.ts'

/** The hue of each series colour, `--rkui-plot-1` to `-8` in tokens/plots.css: change both. */
const SERIES: readonly Hue[] = [
  'teal',
  'yellow',
  'navy',
  'green',
  'sky',
  'coral',
  'grape',
  'tangerine',
]

/** A series to colour: a Plot's layer or a Pie's slice. */
export interface SeriesItem {
  hue?: HueOrHex
  pattern?: Pattern
}

/**
 * Each item's colour, as its `--rkui-plot-hue`: its `hue`, or else the next series colour, in
 * order among the items with no `hue`. A patterned item also gets its stripes' colour
 * (`patternInk()`). A null item has no colour of its own (a Plot's bands and markers): it gets
 * nothing, and takes no series colour from the rest.
 */
export function seriesHues(items: readonly (SeriesItem | null)[]): Record<string, string>[] {
  let next = 0
  return items.map((item) => {
    if (!item) return {}
    if (item.hue) {
      const ink = item.pattern ? patternInk(item.hue) : {}
      return { ...hueVars(item.hue, { fill: '--rkui-plot-hue' }), ...ink }
    }
    const series = next++ % SERIES.length
    const ink = item.pattern ? patternInk(SERIES[series]) : {}
    return { '--rkui-plot-hue': `var(--rkui-plot-${series + 1})`, ...ink }
  })
}
