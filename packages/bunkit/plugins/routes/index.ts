import type { BunPlugin, OnLoadResult, PluginBuilder } from "bun"
import type { Route } from "../../routes"

function onResolve() {
  return { namespace: "bunkit", path: "routes" }
}

function onLoad(list: Route[]) {
  const result: OnLoadResult = { contents: JSON.stringify(list), loader: "json" }
  return () => result
}

// Answers import routes from "bunkit:routes" with the routes scan() found
export function routes(list: Route[]): BunPlugin {
  function setup(build: PluginBuilder) {
    build.onResolve({ filter: /^bunkit:routes$/ }, onResolve)
    build.onLoad({ filter: /^routes$/, namespace: "bunkit" }, onLoad(list))
  }

  return { name: "bunkit-routes", setup }
}
