import { dirname, join } from "node:path"
import { buildTree, parsePath, toRou3 } from "unrouting"

export const folder = "app/routes"

export type Route = {
  // The URL pattern in rou3 syntax, such as /blog/:key*
  path: string
  // The route's index.ts, named the way import.meta.glob names it
  handler: string
  // The index.svelte in the same folder, if there is one
  page?: string
}

export type Page = {
  // The URL the page is served at, such as /about
  path: string
  // The absolute path of the page's index.svelte
  file: string
}

// Folders with an index.ts, which the Worker serves
export function toRoutes(handlers: string[], pageFolders: Set<string>): Route[] {
  const routes: Route[] = []
  const tree = buildTree(handlers)

  for (const { file, path } of toRou3(tree)) {
    const page = pageFolders.has(dirname(file))
      ? join(dirname(file), "index.svelte")
      : undefined

    routes.push({
      handler: `/${join(folder, file)}`,
      page: page && `/${join(folder, page)}`,
      path,
    })
  }

  return routes
}

// Folders with only an index.svelte, which the build renders to HTML
export function toPages(files: string[]): Page[] {
  for (const { file, segments } of parsePath(files)) {
    if (segments.flat().some((part) => part.type !== "static")) {
      throw new Error(
        `${join(folder, file)} has a parameter in its path, so its folder needs an index.ts`,
      )
    }
  }

  const pages: Page[] = []
  const tree = buildTree(files)

  for (const { file, path } of toRou3(tree)) {
    pages.push({ file: join(process.cwd(), folder, file), path })
  }

  return pages
}
