import { getPlatformProxy } from "wrangler"
import { buildAssets } from "../../../lib/assets"
import worker from "../worker"
import type { Env } from "../worker/env"

declare global {
  // --hot keeps globalThis, so a save reuses this instead of starting another
  var platform: Awaited<ReturnType<typeof getPlatformProxy<Env>>> | undefined
}

globalThis.platform ??= await getPlatformProxy<Env>()

const { env } = globalThis.platform

const assets = await buildAssets()

const refresh = `<script>new WebSocket(\`ws://\${location.host}/refresh\`).onmessage = () => location.reload()</script>`

export async function fetch(request: Request, server: Bun.Server<undefined>) {
  const { pathname } = new URL(request.url)
  if (pathname === "/refresh" && server.upgrade(request)) return

  const asset = assets[pathname]
  const response = asset ? new Response(asset) : await worker.fetch(request, env)
  console.log(response.status, request.method, pathname)

  if (!response.headers.get("content-type")?.startsWith("text/html")) return response
  return new Response((await response.text()) + refresh, response)
}
