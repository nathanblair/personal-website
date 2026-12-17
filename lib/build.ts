import { rm } from "node:fs/promises"
import { pages as routes } from "site.pages"
import { renderPage } from "../api/src/render.ts"
import { buildAssets } from "./assets.ts"
import { pages } from "./pages.ts"
import { svelte } from "./svelte.ts"

await rm("dist", { force: true, recursive: true })

for (const [path, file] of Object.entries(await buildAssets())) {
  if (file) await Bun.write(`dist/public${path}`, file)
}

// Every page in app/pages, saved as HTML
for (const [path, page] of Object.entries(routes)) {
  await Bun.write(`dist/public${path === "/" ? "/index" : path}.html`, renderPage(page))
}

// The Worker
await Bun.build({
  conditions: ["worker"],
  entrypoints: ["./api/src/worker.ts"],
  minify: true,
  outdir: "dist/worker",
  plugins: [pages, svelte],
  target: "browser",
})
