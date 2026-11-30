// @ts-check
/**
 * The rkui-plots docs site's own settings for its layout and the docs kit's demos, as the rkui
 * site has its own (site/docs-site.js, and the `docs-site` module in
 * packages/docs-kit/docs-site.d.ts).
 */
import { version } from '../package.json'

/** @type {import('docs-site').DocsSite} */
export default {
  name: 'rkui-plots',
  version,
  // The rkui docs site, which serves this one inside it, at /rkui/.
  other: { name: 'rkui', href: '/rkui/' },
  // rkui-plots has no plain-HTML form.
  htmlTab: false,
  // The rkui-plots components that run in the browser, so an Astro page gives them
  // `client:visible`. Each one's header comment says so.
  interactive: [],
  // The ones that run in the browser only when they hold a certain child: a Plot with a
  // PlotReadout.
  interactiveWith: { Plot: 'PlotReadout' },
}
