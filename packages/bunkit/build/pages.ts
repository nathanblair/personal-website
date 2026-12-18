import { join } from "node:path"
import type { Component } from "svelte"
import { assetsDirectory } from "../config/wrangler.ts"
import type { Page } from "../routes"
import type { Files } from "./files.ts"

type Render = typeof import("../render")
type PageModule = { default: Component }

// Renders each page in a folder without an index.ts to HTML
export async function renderPages(pages: Page[]): Promise<Files> {
  // A new module graph loads the current pages and template, and is dropped when this returns
  using graph = new Bun.ModuleGraph()

  const renderImportPath = Bun.resolveSync("../render/index.ts", import.meta.dir)
  const { renderComponent }: Render = await graph.import(renderImportPath)

  const files: Files = {}
  for (const { file, path } of pages) {
    const { default: component }: PageModule = await graph.import(file)
    const page = await renderComponent(component)

    const name = path === "/" ? "/index" : path
    files[join(assetsDirectory, `${name}.html`)] = await page.text()
  }

  return files
}
