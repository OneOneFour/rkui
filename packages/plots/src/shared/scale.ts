/**
 * Scales and ticks: a linear scale from data to pixels, round 1-2-5 tick values, and their labels
 * as text, with true minus signs and the unit on the top tick.
 */

/** A pair of numbers, low end first in a domain, start first in a range. */
export type Extent = readonly [number, number]

/**
 * A function from `domain` onto `range`, in a straight line. A domain with no width maps every
 * value to the middle of the range.
 */
export function linearScale(domain: Extent, range: Extent): (value: number) => number {
  const [d0, d1] = domain
  const [r0, r1] = range
  if (d0 === d1) return () => (r0 + r1) / 2
  return (value) => r0 + ((value - d0) / (d1 - d0)) * (r1 - r0)
}

/** The largest `count` that `niceTicks` takes; a larger one is taken as this. */
const MOST_STEPS = 50

/**
 * Round tick values, 1, 2 or 5 times a power of ten apart, from at or below `min` to at or above
 * `max`, so the first and last ticks can bound the axis. `count` is about how many steps there
 * are between them, from 1 to 50; 5 when left out. `min` and `max` may come either way round.
 * There are no ticks when either isn't a finite number.
 */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return []
  if (min > max) [min, max] = [max, min]
  if (min === max) return [min]
  const steps = Number.isFinite(count) ? Math.min(MOST_STEPS, Math.max(1, Math.round(count))) : 5
  const rough = (max - min) / steps
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5].map((m) => m * power).find((s) => s >= rough) ?? 10 * power
  // Rounded first: 0.7 / 0.1 is 6.999999999999999, which would start a whole step early.
  const first = Math.floor(roundOff(min / step))
  const last = Math.ceil(roundOff(max / step))
  return Array.from({ length: last - first + 1 }, (_, i) => roundOff((first + i) * step))
}

/** A number with the floating-point noise taken off (0.30000000000000004 becomes 0.3). */
function roundOff(value: number): number {
  return Number(value.toPrecision(12))
}

/**
 * How many digits after the decimal point a number needs, written out in full (up to 20); none for
 * NaN or an infinity.
 */
function decimals(value: number): number {
  if (!Number.isFinite(value)) return 0
  // In exponent form, 0.0025 is "2.5e-3": one digit after the point, moved three places.
  const [mantissa, exponent] = roundOff(value).toExponential().split('e')
  const digits = (mantissa.split('.')[1]?.length ?? 0) - Number(exponent)
  return Math.min(20, Math.max(0, digits))
}

/** How numbers are written as text. */
export interface NumberText {
  /** The locale, so the server and the browser write the same text; 'en' when left out. */
  locale?: string
  /** Options for `Intl.NumberFormat`, such as `{ signDisplay: 'exceptZero' }` for anomalies. */
  format?: Intl.NumberFormatOptions
}

/** Tick labels: how numbers are written, and the unit. */
export interface TickText extends NumberText {
  /** Any unit, such as 'in', '%' or '°C', written after the top tick only; none when left out. */
  unit?: string
}

const MINUS = '−'
const NO_BREAK_SPACE = ' '

/**
 * A function that writes a number as text, with a true minus sign (−) for negative numbers, and
 * none for one that rounds to zero (−0.01 to one decimal is "0"), unless `format` sets its own
 * `signDisplay`. Made once for many numbers, as each makes an `Intl.NumberFormat`.
 */
export function numberWriter({ locale = 'en', format }: NumberText = {}): (value: number) => string {
  const numbers = new Intl.NumberFormat(locale, { signDisplay: 'negative', ...format })
  return (value) => withTrueMinus(numbers, value)
}

/**
 * A label for each tick, in order: true minus signs, none on a zero, and as many decimals as the
 * ticks need unless `format` says otherwise. The unit follows the top tick, the largest, after a
 * no-break space.
 */
export function tickLabels(
  ticks: readonly number[],
  { locale = 'en', format, unit }: TickText = {},
): string[] {
  const digits = Math.max(0, ...ticks.map(decimals))
  const numbers = new Intl.NumberFormat(locale, {
    maximumFractionDigits: Math.max(digits, format?.minimumFractionDigits ?? 0),
    signDisplay: 'negative',
    ...format,
  })
  const top = ticks.indexOf(Math.max(...ticks))
  return ticks.map((tick, i) => {
    const text = withTrueMinus(numbers, tick)
    return unit && i === top ? text + NO_BREAK_SPACE + unit : text
  })
}

/**
 * `value` written by `numbers`, with a true minus (−) for the hyphen in its minus signs: the
 * number's and its exponent's. A hyphen anywhere else, such as in a unit, is left as it is.
 */
function withTrueMinus(numbers: Intl.NumberFormat, value: number): string {
  return numbers
    .formatToParts(value)
    .map((part) =>
      part.type === 'minusSign' || part.type === 'exponentMinusSign'
        ? part.value.replace('-', MINUS)
        : part.value,
    )
    .join('')
}
