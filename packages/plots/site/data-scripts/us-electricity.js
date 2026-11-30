// Makes src/data/us-electricity.json: US electricity net generation by source, each year from 1990
// to 2025, in TWh, from the US EIA's Monthly Energy Review, Table 7.2a (public domain).
// Run: node packages/plots/site/data-scripts/us-electricity.js
import { writeFileSync } from 'node:fs'

const url = 'https://www.eia.gov/totalenergy/data/browser/csv.php?tbl=T07.02A'
const out = new URL('../src/data/us-electricity.json', import.meta.url)
const FIRST = 1990
const LAST = 2025

/** Each source kept, and the table's series (MSN codes) summed into it. */
const SOURCES = {
  coal: ['CLETPUS'],
  gas: ['NGETPUS'],
  nuclear: ['NUETPUS'],
  hydro: ['HVETPUS'],
  wind: ['WYETPUS'],
  solar: ['SOETPUS'],
  // Petroleum, other fossil gases, wood, waste and geothermal. Pumped storage, which uses more
  // than it makes, is left out.
  other: ['PAETPUS', 'OJETPUS', 'WDETPUS', 'WSETPUS', 'GEETPUS'],
}

const text = await (await fetch(url)).text()
// Each row: "MSN","YYYYMM","Value",…; a year's total has the month 13.
const yearly = new Map()
for (const line of text.trim().split('\n').slice(1)) {
  const [msn, period, value] = line.split('","').map((cell) => cell.replaceAll('"', ''))
  const year = Number(period.slice(0, 4))
  if (period.endsWith('13') && year >= FIRST && year <= LAST) yearly.set(`${msn} ${year}`, value)
}

const years = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i)
/** One source's TWh for each year (the table is in million kWh, which is GWh), to 0.1 TWh. */
const twh = (codes) =>
  years.map((year) => {
    const sum = codes.reduce((total, code) => {
      const value = Number(yearly.get(`${code} ${year}`))
      if (!Number.isFinite(value)) throw new Error(`No value for ${code} in ${year}`)
      return total + value
    }, 0)
    return Math.round(sum / 100) / 10
  })

const data = {
  source: url,
  fetched: new Date().toISOString().slice(0, 10),
  years,
  ...Object.fromEntries(
    Object.entries(SOURCES).map(([name, codes]) => [`${name}_twh`, twh(codes)]),
  ),
}
writeFileSync(out, JSON.stringify(data))
console.log(`us-electricity.json: ${years.length} years, ${Object.keys(SOURCES).length} sources`)
