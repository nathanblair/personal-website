import { scan } from "../routes/scan.ts"
import type { Files } from "./files.ts"
import { renderPages } from "./pages.ts"
import { copyStatic } from "./static.ts"
import { compileStyles } from "./styles.ts"
import { bundleWorker, type WorkerOptions } from "./worker.ts"

// Builds every file of the site in memory
export async function build(options: WorkerOptions = {}): Promise<Files> {
  const { pages, routes } = scan()

  const staticFiles = copyStatic()
  const html = await renderPages(pages)
  const styles = await compileStyles()
  const worker = await bundleWorker(routes, options)

  return { ...staticFiles, ...html, ...styles, ...worker }
}
