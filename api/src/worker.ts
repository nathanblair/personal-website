import type { R2Bucket } from "@cloudflare/workers-types"
import Post from "@components/post.svelte"
import { pages } from "site.pages"
import { renderPage } from "./render.ts"

export interface Env {
  blogs: R2Bucket
}

const html = (body: string) =>
  new Response(body, { headers: { "content-type": "text/html; charset=utf-8" } })

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)

    const page = pages[pathname]
    if (page) return html(renderPage(page))

    // A post's URL is /blog/ followed by its key in R2, such as /blog/2025/06/02/abc
    const [, key] = pathname.match(/^\/blog\/(.+)$/) ?? []
    const post = key ? await env.blogs.get(key) : null
    if (!post) return new Response("Not found", { status: 404 })

    return html(
      renderPage(Post, {
        content: await post.text(),
        title: post.customMetadata?.title ?? "",
      }),
    )
  },
}
