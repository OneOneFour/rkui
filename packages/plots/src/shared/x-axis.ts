/**
 * The x axis of a plot whose values sit on an even grid, one per step: step i is a number
 * (`start + i * step`), a date (`start` plus i days, months or years) or a name (`names[i]`).
 * Ticks for each, at step indexes: as many numbers or dates as fit the plot's width, and every
 * name, cut short to fit. And round numbers over any range of values, for a number axis whose
 * layers have x values of their own (points, a histogram's bins).
 */
import { fitLabel } from './labels'
import { niceTicks, tickLabels } from './scale'

/** How far apart the steps of a date axis are. */
export type Interval = 'day' | 'month' | 'year'

/** An axis of numbers: step i is `start + i * step`. */
export interface NumberAxis {
  kind: 'number'
  start: number
  step: number
}

/** An axis of dates: step i is `start` plus i intervals. `start` is an ISO date, '2025-01-01'. */
export interface DateAxis {
  kind: 'date'
  start: string
  interval: Interval
}

/** An axis of names, such as places or groups: step i is `names[i]`. */
export interface NamesAxis {
  kind: 'names'
  names: readonly string[]
}

export type XAxis = NumberAxis | DateAxis | NamesAxis

/** A tick: the step index it sits at (between two steps for a day axis's month starts), and its label. */
export interface XTick {
  index: number
  text: string
}

/** About how much width each tick label needs, with the space round it. */
const TICK_ROOM = 48
/** About how much width a day's label ("Jan 15") needs, with the space round it. */
const DAY_TICK_ROOM = 64
/**
 * The month steps tried for a date axis's ticks, fewest months first: every 1, 2, 3 or 6 months,
 * then every 1, 2, 5, 10, 20, 50… years, up to every 5,000.
 */
const EVERY_MONTHS = [
  1, 2, 3, 6, 12, 24, 60, 120, 240, 600, 1200, 2400, 6000, 12_000, 24_000, 60_000,
]
/** The day steps tried for a day axis's ticks. */
const EVERY_DAYS = [1, 2, 7, 14]
const DAY = 86_400_000
/** How close a tick's step index must be to a whole step to count as on one. */
const ON_STEP = 1e-9
/**
 * About how many steps a value axis has between its ticks at the least, as the y axis has: fewer
 * would leave the axis far wider than its values.
 */
const VALUE_STEPS = 4
/** The space between two names under neighbouring steps. */
const NAME_GAP = 8
/** The fewest letters a name keeps when it is cut short to fit under its step. */
const NAME_LETTERS = 3

/**
 * The ticks of an x axis whose last step is `last`, over a plot `width` px wide: round numbers, or
 * month or year starts, as many as fit, or every name. `locale` writes the labels.
 */
export function xTicks(axis: XAxis, last: number, width: number, locale = 'en'): XTick[] {
  if (axis.kind === 'names') return nameTicks(axis, last, width)
  return axis.kind === 'number'
    ? numberTicks(axis, last, width, locale)
    : dateTicks(axis, last, width, locale)
}

/**
 * An axis of numbers from `start`, `step` apart. Stops the build with a clear message when `step`
 * isn't a number other than 0.
 */
export function numberAxis(start: number, step: number): NumberAxis {
  if (!Number.isFinite(step) || step === 0) {
    throw new Error(
      `Plot: \`x-step\` is how far apart the x steps are, a number other than 0 (x-step={2} in Astro), not ${JSON.stringify(step)}.`,
    )
  }
  return { kind: 'number', start, step }
}

/** Where a number `value` lies on a number axis, as a step index: between steps for most values. */
export function stepOf(axis: NumberAxis, value: number): number {
  return (value - axis.start) / axis.step
}

/** The number at step index `step` of a number axis. */
export function valueOf(axis: NumberAxis, step: number): number {
  return axis.start + step * axis.step
}

/**
 * An axis of `names`, each written as text. Stops the build with a clear message unless they are
 * a list of at least one name.
 */
export function namesAxis(names: unknown): NamesAxis {
  if (!Array.isArray(names) || names.length === 0) {
    throw new Error(
      `Plot: \`x-names\` is a list of names, one per x step, such as :x-names="['Biscoe', 'Dream']" (x-names={['Biscoe', 'Dream']} in Astro); not ${JSON.stringify(names)}.`,
    )
  }
  return { kind: 'names', names: names.map(String) }
}

/**
 * Stops the build with a clear message unless a names axis has a name for each of its `steps`
 * steps.
 */
export function checkNameCount(axis: NamesAxis, steps: number): void {
  if (axis.names.length === steps) return
  throw new Error(
    `Plot: \`x-names\` names each x step, so it needs ${steps} names, as many as its longest layer has values; it has ${axis.names.length}.`,
  )
}

/**
 * A name under every step, cut short to the step's width; none is left out. The axis has half a
 * step's room at either end, so every name sits inside the plot. Stops the build with a clear
 * message when a step is too narrow even for a name cut short to three letters.
 */
function nameTicks(axis: NamesAxis, last: number, width: number): XTick[] {
  const step = width / (last + 1)
  return axis.names.map((name, index) => {
    const text = fitLabel(name, step - NAME_GAP)
    // Less the ellipsis.
    if (text !== name && text.length - 1 < NAME_LETTERS) {
      throw new Error(
        `Plot: the names on its x axis don't fit under their steps, even cut short to ${NAME_LETTERS} letters, as a step is ${Math.floor(step)}px wide on its narrow drawing. Use fewer steps, or shorter names.`,
      )
    }
    return { index, text }
  })
}

/**
 * The ticks of an x axis of values, over `low` to `high`, for a plot `width` px wide: round
 * numbers, as many as fit and about four at least, from at or below `low` to at or above `high`,
 * so the first and last bound the axis. Written as `numberTicks` writes them.
 */
export function valueTicks(
  low: number,
  high: number,
  width: number,
  locale = 'en',
): { value: number; text: string }[] {
  const values = niceTicks(low, high, Math.max(VALUE_STEPS, Math.floor(width / (2 * TICK_ROOM))))
  const texts = tickLabels(values, { locale, format: { useGrouping: 'min2' } })
  return values.map((value, i) => ({ value, text: texts[i] }))
}

/**
 * Round numbers between the axis's first and last values, each on a step, with no thousands
 * separator in a four-digit number, so a year reads 1900.
 */
function numberTicks(axis: NumberAxis, last: number, width: number, locale: string): XTick[] {
  const end = axis.start + last * axis.step
  const [low, high] = [Math.min(axis.start, end), Math.max(axis.start, end)]
  // No more ticks than steps, so they are never closer together than the steps.
  const count = Math.max(1, Math.min(last, Math.floor(width / (2 * TICK_ROOM))))
  const ticks = niceTicks(low, high, count).flatMap((value) => {
    const index = (value - axis.start) / axis.step
    const onStep = Math.abs(index - Math.round(index)) < ON_STEP
    return value >= low && value <= high && onStep ? [{ value, index: Math.round(index) }] : []
  })
  const texts = tickLabels(
    ticks.map((tick) => tick.value),
    { locale, format: { useGrouping: 'min2' } },
  )
  return ticks.map((tick, i) => ({ index: tick.index, text: texts[i] }))
}

/** The UTC time of midnight on a day: `month` from 0, and any year, 0 to 99 too. */
function utcDay(year: number, month: number, day: number): number {
  const date = new Date(0)
  date.setUTCFullYear(year, month, day)
  return date.getTime()
}

/**
 * The UTC time of an ISO date, '2025-01-01'. Stops the build with a clear message for anything
 * else, or a day the month doesn't have.
 */
export function parseDate(date: string): number {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== date) {
    throw new Error(`Plot: \`start\` is a date written as 2025-01-01, not "${date}".`)
  }
  return time
}

/** A place a tick may go: its step index, and its month counted from year 0 (year × 12 + month). */
interface MonthStart {
  index: number
  month: number
}

/**
 * Every place a date axis may have a tick: each step of a month or year axis, and each first of
 * the month on a day axis.
 */
function monthStarts(axis: DateAxis, last: number): MonthStart[] {
  const start = parseDate(axis.start)
  const year = new Date(start).getUTCFullYear()
  const first = year * 12 + new Date(start).getUTCMonth()
  if (axis.interval !== 'day') {
    return Array.from({ length: last + 1 }, (_, index) => ({
      index,
      month: axis.interval === 'year' ? (year + index) * 12 : first + index,
    }))
  }
  const starts: MonthStart[] = []
  for (let month = first; ; month++) {
    const time = utcDay(Math.floor(month / 12), month % 12, 1)
    if (time > start + last * DAY) return starts
    if (time >= start) starts.push({ index: (time - start) / DAY, month })
  }
}

/**
 * Ticks for a date axis. On a month or year axis, they are at month or year starts, every 1, 2, 3
 * or 6 months, or every 1, 2, 5, 10… years: the fewest months apart that fit. A month tick is the
 * month's short name, except January on an axis of more than one year, which is the year. A day
 * axis takes those month ticks or a tick every 1, 2, 7 or 14 days, whichever gives more ticks that
 * fit; the month ticks when both give as many.
 */
function dateTicks(axis: DateAxis, last: number, width: number, locale: string): XTick[] {
  const months = monthTicks(monthStarts(axis, last), width, locale)
  if (axis.interval !== 'day') return months
  const days = dayTicks(axis, last, width, locale)
  return days.length > months.length ? days : months
}

/** Ticks at the month starts, the fewest months apart that fit. */
function monthTicks(starts: MonthStart[], width: number, locale: string): XTick[] {
  const fits = (ticks: MonthStart[]) => ticks.length <= width / TICK_ROOM
  const every =
    EVERY_MONTHS.find((months) => fits(starts.filter((start) => start.month % months === 0))) ??
    EVERY_MONTHS[EVERY_MONTHS.length - 1]
  const years = new Set(starts.map((start) => Math.floor(start.month / 12)))
  const monthName = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
  const yearName = new Intl.DateTimeFormat(locale, { year: 'numeric', timeZone: 'UTC' })
  return starts
    .filter((start) => start.month % every === 0)
    .map(({ index, month }) => {
      const date = utcDay(Math.floor(month / 12), month % 12, 1)
      const asYear = every >= 12 || (month % 12 === 0 && years.size > 1)
      return { index, text: (asYear ? yearName : monthName).format(date) }
    })
}

/** Ticks every 1, 2, 7 or 14 days from the first, the fewest days apart that fit; none if none do. */
function dayTicks(axis: DateAxis, last: number, width: number, locale: string): XTick[] {
  const start = parseDate(axis.start)
  const every = EVERY_DAYS.find((days) => Math.floor(last / days) + 1 <= width / DAY_TICK_ROOM)
  if (every === undefined) return []
  const name = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' })
  return Array.from({ length: Math.floor(last / every) + 1 }, (_, i) => ({
    index: i * every,
    text: name.format(start + i * every * DAY),
  }))
}
