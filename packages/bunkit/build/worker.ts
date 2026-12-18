import { workerPath } from "../config/wrangler.ts"
import { routes } from "../plugins/routes"
import { svelte } from "../plugins/svelte"
import { template } from "../plugins/template"
import type { Route } from "../routes"
import type { Files } from "./files.ts"

export type WorkerOptions = {
  // The dev server passes "inline", so errors point at the original source files
  sourcemap?: "inline"
}

// Bundles the Worker into the file wrangler.jsonc's main points at. Bun.build throws when a build fails
export async function bundleWorker(
  list: Route[],
  options: WorkerOptions = {},
): Promise<Files> {
  const { outputs } = await Bun.build({
    conditions: ["worker"],
    entrypoints: ["./api/lib/worker/index.ts"],
    minify: true,
    plugins: [routes(list), svelte, template],
    sourcemap: options.sourcemap,
    target: "browser",
  })

  const [bundle] = outputs
  if (!bundle) throw new Error("The Worker build produced no output")

  return { [workerPath]: bundle }
}
