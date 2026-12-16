# fzf Open-source Portfolio

A static portfolio for `fzf54122`. Its English-default homepage adapts the layout and visual style of a captured Stencil page; it is not a 1:1 recreation. The nine homepage product links appear as stars by default and reveal their labels on hover or keyboard focus. The homepage has a Chinese/English switch and links to nine independently deployed GitHub Pages product sites. The product pages are inspired by omp's presentation, but are separately maintained and published by their respective product repositories; the root site does not generate or host them.

## Product sites

Each homepage link uses the canonical repository slug from `src/products.json`:

- [Proof](https://fzf54122.github.io/proof-runner/)
- [Tandem](https://fzf54122.github.io/tandem-sync/)
- [Siskin](https://fzf54122.github.io/siskin/)
- [Pulse](https://fzf54122.github.io/pulse-monitor/)
- [Folio](https://fzf54122.github.io/folio-launcher/)
- [Keel](https://fzf54122.github.io/keel/)
- [Facet](https://fzf54122.github.io/facet-api/)
- [Lilt](https://fzf54122.github.io/lilt-cli/)
- [Echo](https://fzf54122.github.io/echo-tcp/)

The root homepage is published at <https://fzf54122.github.io/>. Its language toggle switches the homepage labels and metadata between English (default) and Chinese; it does not translate the product pages from the root site.

## Local build and preview

Install dependencies and start the local preview:

```bash
npm ci
npm run dev
```

`npm run dev` builds the site and serves the generated `dist/` directory on `127.0.0.1` using Vite preview. To generate the static site without starting the preview:

```bash
npm run build
```

The homepage catalogue is maintained in `src/products.json`; its Stencil-derived template and rendering assets are under `reference-recreation/stencil/`. The homepage generator uses an original fox mark rather than the reference site's brand assets. Product-page export tooling (`npm run export:products`) is a separate maintainer utility that writes into neighboring `product-sites/` clones; it does not publish those sites.

## Deployment

`.github/workflows/pages.yml` builds and deploys the root `dist/` site to GitHub Pages when a commit is pushed to `main`, or when the workflow is manually dispatched. This root workflow does not deploy or update any of the nine product sites, which have their own repository sources and deployment workflows.
