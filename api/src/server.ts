// import { Miniflare } from "miniflare"

import { serve } from "bun"
import { buildAssets } from "../../lib/assets.ts"
import worker from "./worker.ts"

// const mf = new Miniflare({
//   modules: true,
//   r2Buckets: ["blogs"],
//   script: "export default { fetch: () => new Response() }",
// })

// const blogs = await mf.getR2Bucket("blogs")
// await blogs.put("test", "Miniflare works on Bun")
// const saved = await blogs.get("test")
// console.log(await saved?.text())

// Added to every page on this machine only, so the open tab reloads after a save
const refresh = `<script>new WebSocket(\`ws://\${location.host}/refresh\`).onmessage = () => location.reload()</script>`
const assets = await buildAssets()

const server = serve({
  development: { console: true, hmr: true },

  fetch: async (request, server) => {
    const { pathname } = new URL(request.url)
    if (pathname === "/refresh" && server.upgrade(request)) return

    const asset = assets[pathname]
    const response = asset ? new Response(asset) : await worker.fetch(request)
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
