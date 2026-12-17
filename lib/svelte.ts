import { type BunPlugin, plugin } from "bun"
import { compile } from "svelte/compiler"

export const svelte: BunPlugin = {
  name: "svelte",
  setup(build) {
    const bundling = Boolean(build.config)

    build.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
      const source = await Bun.file(path).text()

      const { js } = compile(source, {
        css: "injected",
        filename: path,
        generate: "server",
      })

      // Bun doesn't watch files loaded by a plugin, but it does watch this import
      const watch = bundling
        ? ""
        : `\nimport ${JSON.stringify(`${path}?source`)} with { type: "text" }`

      return { contents: js.code + watch, loader: "js" }
    })
  },
}

plugin(svelte)
