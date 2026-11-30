/**
 * A readout's words for each day of central-park-tmax.json, for the Plot page's PlotReadout demo:
 * the day, 2025's daily high, and the usual range, the 10th to 90th percentile over 1991–2020,
 * such as '12 Mar: 2025 was 8 °C; usual 5–11 °C'.
 */
import park from '../../data/central-park-tmax.json'

const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const number = new Intl.NumberFormat('en', { maximumFractionDigits: 0, signDisplay: 'negative' })

/** A temperature to the degree, with a true minus sign. */
function degrees(value) {
  return number.format(value).replace('-', '−')
}

/** A range of temperatures, with an en dash, or with 'to' after a minus sign. */
function range(low, high) {
  const from = degrees(low)
  return `${from}${from.startsWith('−') ? ' to ' : '–'}${degrees(high)} °C`
}

export const parkDays = park.recent_c.map((value, day) => {
  const when = date.format(Date.UTC(2025, 0, 1 + day))
  const year = value === null ? '2025 has no value' : `2025 was ${degrees(value)} °C`
  return `${when}: ${year}; usual ${range(park.p10_c[day], park.p90_c[day])}`
})
