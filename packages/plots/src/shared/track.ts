/**
 * A track: a value axis drawn in HTML across a row, for ValueRows. A value sits a percentage of
 * the way along it, and the labels under it are its ends and a reference value, which is hidden
 * on a track too narrow for it to clear the ends' labels.
 */
import { niceTicks, tickLabels, type Extent, type TickText } from './scale'
import { extent, FLAT_WIDEN, isValue, type Values } from './values'

/** About the widest a label's characters are, in em: a digit in tabular figures is about 0.6em. */
const CHAR_WIDTH = 0.6
/** The least room between the reference's label and an end's, in em. */
const LABEL_GAP = 0.5

/** A label under a track: how far along it, in percent, and its text. */
export interface TrackTick {
  at: number
  text: string
  /** Which of its ends sits at `at`: the first label's start, the last's end, or its middle. */
  align: 'start' | 'middle' | 'end'
  /** The reference's label only: the narrowest track, in em, on which it clears the ends' labels. */
  need?: number
}

/**
 * The range a track shows: `domain` as given, or else the values' range rounded out to round
 * numbers (0 to 1 with no values). Stops with a clear message, naming `group`, when `domain`
 * isn't two numbers, low first, or leaves out one of the values, which would look like a value
 * at its end.
 */
export function trackDomain(group: string, values: Values, domain?: Extent): Extent {
  const range = extent(values)
  if (domain) {
    const [low, high] = domain
    if (!Number.isFinite(low) || !Number.isFinite(high) || low >= high) {
      throw new Error(
        `${group}: \`domain\` is the range it shows, two numbers, low first: :domain="[0, 100]" (domain={[0, 100]} in Astro); not ${JSON.stringify(domain)}.`,
      )
    }
    if (range && (range[0] < low || range[1] > high)) {
      const outside = range[0] < low ? range[0] : range[1]
      throw new Error(
        `${group}: \`domain\` ${JSON.stringify(domain)} leaves out ${outside}, which would be drawn at its end; give one that holds every value, or leave it out to fit them.`,
      )
    }
    return domain
  }
  if (!range) return [0, 1]
  const [low, high] = range
  const flat = low === high ? Math.abs(low) * FLAT_WIDEN || 1 : 0
  const ticks = niceTicks(low - flat, high + flat, 4)
  return [ticks[0], ticks[ticks.length - 1]]
}

/** How far along a track `value` sits, in percent: 0 at its low end and 100 at its high end. */
export function trackAt(value: number, [low, high]: Extent): number {
  return (100 * (value - low)) / (high - low)
}

/**
 * The labels under a track: its two ends, and `reference` when it is inside the track, with the
 * width the track needs to show it. The reference is rounded to as many decimals as the track's
 * round steps have (an average of 4207.057 on a track from 2500 to 6500 reads "4,207"), unless
 * `format` says otherwise. The unit follows the high end.
 */
export function trackTicks(
  domain: Extent,
  reference: number | undefined,
  text: TickText,
): TrackTick[] {
  const [low, high] = domain
  if (!isValue(reference) || reference <= low || reference >= high) {
    const [start, end] = tickLabels([low, high], text)
    return [
      { at: 0, text: start, align: 'start' },
      { at: 100, text: end, align: 'end' },
    ]
  }
  const [first, second] = niceTicks(low, high, 4)
  const digits = Math.max(0, -Math.floor(Math.log10(second - first)))
  const [start, middle, end] = tickLabels([low, Number(reference.toFixed(digits)), high], text)
  const share = (reference - low) / (high - low)
  const half = (middle.length * CHAR_WIDTH) / 2 + LABEL_GAP
  const need = Math.max(
    (start.length * CHAR_WIDTH + half) / share,
    (end.length * CHAR_WIDTH + half) / (1 - share),
  )
  return [
    { at: 0, text: start, align: 'start' },
    { at: 100 * share, text: middle, align: 'middle', need },
    { at: 100, text: end, align: 'end' },
  ]
}
