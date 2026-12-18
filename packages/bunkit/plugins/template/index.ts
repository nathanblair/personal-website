import { type BunPlugin, plugin } from "bun"

function onResolve() {
  return { path: `${process.cwd()}/app/index.html` }
}

// The site's page template, which bunkit imports as bunkit:template
export const template: BunPlugin = {
  name: "bunkit-template",
  setup: (build) => void build.onResolve({ filter: /^bunkit:template$/ }, onResolve),
}

plugin(template)
