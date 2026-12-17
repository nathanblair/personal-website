import { serve } from "bun"
import { getPlatformProxy } from "wrangler"
import { buildAssets } from "../../lib/assets.ts"
import worker, { type Env } from "./worker.ts"

declare global {
  // --hot keeps globalThis, so a save reuses this instead of starting another
  var platform: Awaited<ReturnType<typeof getPlatformProxy<Env>>> | undefined
}

globalThis.platform ??= await getPlatformProxy<Env>()

const { env } = globalThis.platform

// Added to every page on this machine only, so the open tab reloads after a save
const refresh = `<script>new WebSocket(\`ws://\${location.host}/refresh\`).onmessage = () => location.reload()</script>`
const assets = await buildAssets()

const server = serve({
  development: { console: true, hmr: true },

  fetch: async (request, server) => {
    const { pathname } = new URL(request.url)
    if (pathname === "/refresh" && server.upgrade(request)) return

    const asset = assets[pathname]
    const response = asset ? new Response(asset) : await worker.fetch(request, env)
    console.log(response.status, request.method, pathname)

    if (!response.headers.get("content-type")?.startsWith("text/html")) return response
    return new Response((await response.text()) + refresh, response)
  },

  websocket: {
    message(_ws, _message) {},
    open(ws) {
      ws.subscribe("refresh")
    },
  },
})

server.publish("refresh", "")
console.log(`🚀 Server running at ${server.url}`)
