import type { Component } from "svelte"
import Post from "#components/post.svelte"
import { renderComponent } from "../../../lib/render.ts"
import type { Env } from "./env.ts"
import { pages } from "./pages.ts"

const html = (body: string) =>
  new Response(body, { headers: { "content-type": "text/html; charset=utf-8" } })

async function handlePage(component: Component) {
  return html(renderComponent(component))
}

async function handlePost(env: Env, pathname: string) {
  const [, key] = pathname.match(/^\/blog\/(.+)$/) ?? []
  const post = key ? await env.blogs.get(key) : null

  const type = post?.httpMetadata?.contentType ?? ""
  if (!post || !type.startsWith("multipart/form-data"))
    return new Response("Not found", { status: 404 })

  const form = await new Response(await post.arrayBuffer(), {
    headers: { "content-type": type },
  }).formData()

  const content = form.get("html")
  if (typeof content !== "string") return new Response("Not found", { status: 404 })

  return html(renderComponent(Post, { content, title: post.customMetadata?.title ?? "" }))
}

export async function fetch(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url)

  const page = pages[pathname]
  if (page) return handlePage(page)

  return handlePost(env, pathname)
}
