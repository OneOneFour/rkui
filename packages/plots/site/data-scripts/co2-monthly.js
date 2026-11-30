// Makes src/data/co2-monthly.json: Mauna Loa monthly mean CO2, 1990 to last complete year.
// Source: NOAA GML. Run: node packages/plots/site/data-scripts/co2-monthly.js
import { writeFileSync } from 'node:fs'

const url = 'https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.csv'
const out = new URL('../src/data/co2-monthly.json', import.meta.url)
const first = 1990
const last = new Date().getFullYear() - 1

const text = await (await fetch(url)).text()
const rows = text
  .split('\n')
  .filter((line) => line && !line.startsWith('#') && !line.startsWith('year'))
  .map((line) => line.split(',').map(Number))
  .filter(([year]) => year >= first && year <= last)

const data = {
  source: url,
  fetched: new Date().toISOString().slice(0, 10),
  units: 'ppm',
  year: rows.map((r) => r[0]),
  month: rows.map((r) => r[1]),
  mean_ppm: rows.map((r) => r[3]),
  deseasonalized_ppm: rows.map((r) => r[4]),
}
writeFileSync(out, JSON.stringify(data))
console.log(`co2-monthly.json: ${rows.length} months, ${first}-${last}`)
