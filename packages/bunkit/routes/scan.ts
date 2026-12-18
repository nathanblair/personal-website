import { dirname } from "node:path"
import { Glob } from "bun"
import { folder, type Page, type Route, toPages, toRoutes } from "."

// Reads app/routes once and sorts each folder into a Worker route or a prerendered page
export function scan(): { routes: Route[]; pages: Page[] } {
  const handlers = [...new Glob("**/index.ts").scanSync(folder)]
  const svelteFiles = [...new Glob("**/index.svelte").scanSync(folder)]

  const handlerFolders = new Set(handlers.map(dirname))
  const pageFolders = new Set(svelteFiles.map(dirname))
  const prerendered = svelteFiles.filter((file) => !handlerFolders.has(dirname(file)))

  return { pages: toPages(prerendered), routes: toRoutes(handlers, pageFolders) }
}
