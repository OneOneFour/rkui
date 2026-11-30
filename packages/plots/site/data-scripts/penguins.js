// Makes src/data/penguins.json: Palmer penguins (CC0), rows with every measurement present.
// Run: node packages/plots/site/data-scripts/penguins.js
import { writeFileSync } from 'node:fs'

const url =
  'https://raw.githubusercontent.com/allisonhorst/palmerpenguins/main/inst/extdata/penguins.csv'
const out = new URL('../src/data/penguins.json', import.meta.url)

const text = await (await fetch(url)).text()
const [head, ...lines] = text.trim().split('\n')
const names = head.split(',')
const rows = lines
  .map((line) => line.split(',').map((c) => c.trim()))
  .filter((cells) => cells.length === names.length && !cells.includes('NA'))
const col = (name) => rows.map((cells) => cells[names.indexOf(name)])
const num = (name) => col(name).map(Number)

const data = {
  source: url,
  fetched: new Date().toISOString().slice(0, 10),
  species: col('species'),
  island: col('island'),
  sex: col('sex'),
  bill_length_mm: num('bill_length_mm'),
  bill_depth_mm: num('bill_depth_mm'),
  flipper_length_mm: num('flipper_length_mm'),
  body_mass_g: num('body_mass_g'),
  year: num('year'),
}
writeFileSync(out, JSON.stringify(data))
console.log(`penguins.json: ${rows.length} penguins`)
