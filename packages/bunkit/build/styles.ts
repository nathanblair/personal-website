import { join } from "node:path"
import { Glob } from "bun"
import { config } from "../config"
import { assetsDirectory } from "../config/wrangler.ts"
import type { Files } from "./files.ts"

const folder = "app/styles"

// Each stylesheet in app/styles, compiled with the site's plugins. Bun.build throws when a build fails
export async function compileStyles(): Promise<Files> {
  const entrypoints = [...new Glob(`${folder}/*.css`).scanSync()]
  const { outputs } = await Bun.build({
    entrypoints,
    minify: true,
    plugins: config.plugins,
  })

  const files: Files = {}
  for (const output of outputs) files[join(assetsDirectory, output.path)] = output

  return files
}
