// @ts-check
/**
 * The rkui docs site's own settings for its layout and the docs kit's demos, as the rkui-plots
 * site (packages/plots/site/) has its own docs-site.js. Each site's astro.config.js points the
 * `docs-site` module here (packages/docs-kit/docs-site.d.ts).
 */
import { version } from '../package.json'

/** @type {import('docs-site').DocsSite} */
export default {
  name: 'rkui',
  version,
  htmlTab: true,
}
