import { relative } from "node:path"
import type { Files } from "#lib/build"
import wrangler from "../../../wrangler.jsonc"
import { withRefresh } from "./refresh"

// The path Cloudflare serves a static file at: about.html at /about, index.html at /
function url(path: string) {
  if (!path.endsWith(".html")) return `/${path}`
  return `/${path.slice(0, -".html".length)}`.replace(/\/index$/, "") || "/"
}

// Turns the built static files into Bun.serve routes, which Bun serves from memory
export async function routes(files: Files): Promise<Record<string, Response>> {
  const served: Record<string, Response> = {}

  for (const [file, contents] of Object.entries(files)) {
    const path = relative(wrangler.assets.directory, file)
    // Skips files outside the static folder, such as the Worker
    if (path.startsWith("..")) continue

    // Bun.file only looks at the file extension here, to pick the content type
    const headers = { "content-type": Bun.file(file).type }
    const response = withRefresh(new Response(contents, { headers }))

    // Bun.serve sends a route's response on every request, so its body is read once here
    served[url(path)] = new Response(await response.arrayBuffer(), response)
  }

  return served
}
