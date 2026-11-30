/**
 * The `docs-site` module: what differs between the docs sites that share the docs kit's Demo,
 * sidebar and the rest. Each site's astro.config.js points it at its own docs-site.js, so the
 * kit's code, and each site's own, imports `docs-site` and gets the settings of the site being
 * built.
 */
declare module 'docs-site' {
  export interface DocsSite {
    /** The package's name, as the page titles and the logo's label give it, e.g. 'rkui'. */
    name: string
    /** The version these docs describe, from the package's package.json. */
    version: string
    /** Another docs site to link from the top bar; no link when left out. */
    other?: { name: string; href: string }
    /** Whether demos show an HTML tab: what a plain HTML page writes. */
    htmlTab: boolean
    /**
     * The site's own package's components that run in the browser, so an Astro page gives them
     * `client:visible` (lib/interactive-components.js); none when left out, as for rkui,
     * whose own are listed there.
     */
    interactive?: string[]
    /**
     * The site's own package's components that run in the browser only when they hold a certain
     * child, each with that child's name, such as `{ Plot: 'PlotReadout' }`; none when left out.
     */
    interactiveWith?: Record<string, string>
  }

  const site: DocsSite
  export default site
}
