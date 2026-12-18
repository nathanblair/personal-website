import { type BunPlugin, type OnLoadResult, plugin } from "bun"
import { compile } from "svelte/compiler"

async function onLoad({ path }: { path: string }): Promise<OnLoadResult> {
  const { js } = compile(await Bun.file(path).text(), {
    css: "injected",
    filename: path,
    generate: "server",
  })

  return { contents: js.code, loader: "js" }
}

export const svelte: BunPlugin = {
  name: "svelte",
  setup: (build) => void build.onLoad({ filter: /\.svelte$/ }, onLoad),
}

plugin(svelte)
