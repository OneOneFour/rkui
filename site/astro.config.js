import { fileURLToPath } from 'node:url'
import { docsConfig } from '@oneonefour/docs-kit/docs-config.js'
import { RKUI_BASE } from './base.js'

// The rkui docs site, set up from the docs kit's config (packages/docs-kit/docs-config.js).
export default docsConfig({
  base: RKUI_BASE,
  settings: fileURLToPath(new URL('./docs-site.js', import.meta.url)),
})
