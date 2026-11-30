// Makes src/data/gistemp-monthly.json: NASA GISTEMP v4 global land-ocean anomaly, 1950 to last complete year.
// Run: node packages/plots/site/data-scripts/gistemp-monthly.js
import { writeFileSync } from 'node:fs'

const url = 'https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv'
const out = new URL('../src/data/gistemp-monthly.json', import.meta.url)
const first = 1950
const last = new Date().getFullYear() - 1

// The server drops requests with Node's default user agent.
const text = await (
  await fetch(url, { headers: { 'User-Agent': 'rkui-plots-data-script' } })
).text()
const years = []
const anomalyC = []
for (const line of text.split('\n')) {
  const cells = line.split(',')
  const year = Number(cells[0])
  if (!(year >= first && year <= last)) continue
  years.push(year)
  // Columns 1 to 12 are Jan to Dec; "***" marks a missing month.
  anomalyC.push(cells.slice(1, 13).map((c) => (c.includes('*') ? null : Number(c))))
}

const data = {
  source: url,
  fetched: new Date().toISOString().slice(0, 10),
  units: 'degrees C anomaly relative to 1951-1980',
  year: years,
  anomaly_c_by_month: anomalyC,
}
writeFileSync(out, JSON.stringify(data))
console.log(`gistemp-monthly.json: ${years.length} years, ${first}-${last}`)
