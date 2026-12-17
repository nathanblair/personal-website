import { rm } from "node:fs/promises"
import { pages } from "../api/src/worker/pages.ts"
import { buildAssets } from "./assets.ts"
import { renderComponent } from "./render.ts"
import { svelte } from "./svelte.ts"

await rm("dist", { force: true, recursive: true })

for (const [path, file] of Object.entries(await buildAssets())) {
  if (file) await Bun.write(`dist/public${path}`, file)
}

// Every page in app/pages, saved as HTML
for (const [path, page] of Object.entries(pages)) {
  await Bun.write(
    `dist/public${path === "/" ? "/index" : path}.html`,
    renderComponent(page),
  )
}

// The Worker
await Bun.build({
  conditions: ["worker"],
  entrypoints: ["./api/src/worker/index.ts"],
  minify: true,
  outdir: "dist/worker",
  plugins: [svelte],
  target: "browser",
})
