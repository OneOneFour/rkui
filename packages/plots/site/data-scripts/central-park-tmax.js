// Makes src/data/central-park-tmax.json: daily maximum temperature at New York Central Park
// (GHCN-Daily station USW00094728): percentiles over 1991-2020 plus the last complete year.
// Each day's percentiles pool the days within a week either side of it, over every year of the
// period, as daily climate normals usually do, so they run smoothly through the year. The file is
// streamed, not saved. Run: node packages/plots/site/data-scripts/central-park-tmax.js
import { writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'

const url =
  'https://www.ncei.noaa.gov/data/global-historical-climatology-network-daily/access/USW00094728.csv'
const out = new URL('../src/data/central-park-tmax.json', import.meta.url)
const normalsFrom = 1991
const normalsTo = 2020
const recentYear = new Date().getFullYear() - 1
const percentiles = [10, 25, 50, 75, 90]
// Each day's percentiles pool this many days either side of it, wrapping at the year's ends.
const windowDays = 7

// Day of year 0-364 in a non-leap year; null for 29 February.
const monthStart = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
const dayIndex = (month, day) =>
  month === 2 && day === 29 ? null : monthStart[month - 1] + day - 1

// Splits one CSV line whose cells may be quoted (the attribute cells hold commas).
function splitCsv(line) {
  const cells = []
  let cell = ''
  let quoted = false
  for (const ch of line) {
    if (ch === '"') quoted = !quoted
    else if (ch === ',' && !quoted) {
      cells.push(cell)
      cell = ''
    } else cell += ch
  }
  cells.push(cell)
  return cells
}

// Linear-interpolated percentile of a sorted list.
function percentile(sorted, p) {
  const at = ((sorted.length - 1) * p) / 100
  const lo = Math.floor(at)
  const hi = Math.ceil(at)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (at - lo)
}

const response = await fetch(url)
const lines = createInterface({ input: Readable.fromWeb(response.body) })

const byDay = Array.from({ length: 365 }, () => [])
const recent = Array(365).fill(null)
let tmaxAt = -1
for await (const line of lines) {
  const cells = splitCsv(line)
  if (tmaxAt < 0) {
    tmaxAt = cells.indexOf('TMAX')
    continue
  }
  const [year, month, day] = cells[1].split('-').map(Number)
  const inNormals = year >= normalsFrom && year <= normalsTo
  if (!inNormals && year !== recentYear) continue
  const index = dayIndex(month, day)
  if (index === null || cells[tmaxAt].trim() === '') continue
  // The next cell is "measurement,quality,source,time"; a quality flag means the value failed a check.
  if (cells[tmaxAt + 1].split(',')[1]) continue
  // GHCN-Daily stores TMAX in tenths of a degree C.
  const tmaxC = Number(cells[tmaxAt]) / 10
  if (inNormals) byDay[index].push(tmaxC)
  if (year === recentYear) recent[index] = tmaxC
}

const data = {
  source: url,
  fetched: new Date().toISOString().slice(0, 10),
  units: 'degrees C',
  normals_period: [normalsFrom, normalsTo],
  window_days: windowDays,
  note: '365 days from 1 January, leaving out 29 February',
}
// Every value within `windowDays` days of each day, in any year of the period, sorted.
const pooled = byDay.map((_, index) => {
  const values = []
  for (let offset = -windowDays; offset <= windowDays; offset++) {
    values.push(...byDay[(index + offset + 365) % 365])
  }
  return values.sort((a, b) => a - b)
})
for (const p of percentiles) {
  data[`p${p}_c`] = pooled.map((values) => Number(percentile(values, p).toFixed(2)))
}
data.recent_year = recentYear
data.recent_c = recent
writeFileSync(out, JSON.stringify(data))
const missing = recent.filter((v) => v === null).length
console.log(
  `central-park-tmax.json: ${pooled[0].length} values pooled for 1 Jan, ${missing} missing days in ${recentYear}`,
)
