import { pages } from "site.pages"
import { renderPage } from "./render.ts"

export default {
  async fetch(request: Request): Promise<Response> {
    const page = pages[new URL(request.url).pathname]
    if (!page) return new Response("Not found", { status: 404 })

    return new Response(renderPage(page), {
      headers: { "content-type": "text/html; charset=utf-8" },
    })
  },
}
