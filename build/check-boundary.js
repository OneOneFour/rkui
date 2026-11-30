// Fails the build if a file under src/ (the core) or packages/plots/src/ (rkui-plots) imports a
// framework it mustn't. No .css or .js file imports a framework (a .astro or .vue file, or anything
// from `astro` or `vue`): components may import the scripts and styles beside them, never the
// other way round, so the CSS and the plain scripts work in any page. Of the .ts files, only each
// package's helpers that work with Vue (its `vueHelpers`) and the core's *-element.ts
// registrations may import Vue, and none imports Astro. There are no .astro files, and custom
// elements are only registered through the core's define-element.ts, from a Vue component, never
// written by hand. rkui-plots has none: it is for Vue and Astro pages only.
import { glob, readFile } from 'node:fs/promises'

const FRAMEWORK_IMPORT =
  /(?:from|import)\s*\(?\s*['"](?:[^'"]*\.(?:astro|vue)|(?:astro|vue)(?::[^'"]*|\/[^'"]*)?)['"]/
const ASTRO_IMPORT = /(?:from|import)\s*\(?\s*['"](?:[^'"]*\.astro|astro(?::[^'"]*|\/[^'"]*)?)['"]/
const CSS_FRAMEWORK_IMPORT = /@import\s+['"][^'"]*\.(?:astro|vue)['"]/

/** The .ts files, under the core's src/, that may import Vue. */
const CORE_VUE_HELPERS = new Set([
  'components/folder/tab-slot.ts',
  'shared/component-id.ts',
  'shared/define-element.ts',
  'shared/live.ts',
  'shared/model-start.ts',
  'shared/option-slot.ts',
  'shared/slot-html.ts',
])

/** The .ts files, under packages/plots/src/, that may import Vue. */
const PLOTS_VUE_HELPERS = new Set([
  'components/color-scale/scale-slot.ts',
  'components/flow-chart/flow-slot.ts',
  'components/graph/graph-slot.ts',
  'components/network/network-slot.ts',
  'components/pie/pie-slot.ts',
  'components/plot/layer-slot.ts',
  'components/plot/use-tween.ts',
  'components/value-rows/value-slot.ts',
  'shared/child-slot.ts',
])

/** Each package's source folder, its Vue helpers, and whether it registers custom elements. */
const PACKAGES = [
  { dir: 'src/', vueHelpers: CORE_VUE_HELPERS, elements: true },
  { dir: 'packages/plots/src/', vueHelpers: PLOTS_VUE_HELPERS, elements: false },
]

/**
 * Whether `file` (relative to its package's source folder, with source `source`) imports a
 * framework it mustn't.
 */
function crossesBoundary(file, source, vueHelpers, elements) {
  if (
    file.endsWith('.ts') &&
    (vueHelpers.has(file) || (elements && file.endsWith('-element.ts')))
  ) {
    return ASTRO_IMPORT.test(source)
  }
  return FRAMEWORK_IMPORT.test(source) || CSS_FRAMEWORK_IMPORT.test(source)
}

const offenders = []
for (const { dir, vueHelpers, elements } of PACKAGES) {
  const src = new URL(`../${dir}`, import.meta.url)
  for await (const file of glob('**/*.{css,js,ts}', { cwd: src })) {
    const source = await readFile(new URL(file, src), 'utf8')
    if (crossesBoundary(file, source, vueHelpers, elements)) offenders.push(`${dir}${file}`)
    if (!elements && file.endsWith('-element.ts')) {
      offenders.push(`${dir}${file} (rkui-plots has no custom elements)`)
    }
    if (
      `${dir}${file}` !== 'src/shared/define-element.ts' &&
      source.includes('customElements.define')
    ) {
      offenders.push(`${dir}${file} (registers a custom element by hand; use defineElement)`)
    }
  }
  for await (const file of glob('**/*.astro', { cwd: src })) {
    offenders.push(`${dir}${file} (an Astro component; components are .vue)`)
  }
}

if (offenders.length > 0) {
  throw new Error(
    `These files break the library boundary (build/check-boundary.js):\n${offenders.join('\n')}`,
  )
}
console.log('boundary: no package source file imports a framework it must not, and no .astro files')
