import { fileURLToPath } from 'node:url'
import { docsConfig } from '@oneonefour/docs-kit/docs-config.js'
import { PLOTS_BASE } from './base.js'

// The rkui-plots docs site, set up from the docs kit's config (packages/docs-kit/docs-config.js);
// docs-site.js says what differs from the rkui site. It builds into the rkui site's output, at its
// own base, so one GitHub Pages folder serves both. The rkui site's build empties that folder, so
// the rkui site builds first.
// Its package.json names only the Astro integrations: Astro bundles the ones a site's package.json
// lists, and the plots package's own doesn't. The packages themselves come from the repository's
// root.
export default docsConfig({
  base: PLOTS_BASE,
  settings: fileURLToPath(new URL('./docs-site.js', import.meta.url)),
  outDir: fileURLToPath(new URL('../../../site/dist/plots/', import.meta.url)),
})
