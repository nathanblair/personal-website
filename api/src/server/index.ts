import { serve } from "bun"
import { fetch } from "./fetch"
import { websocket } from "./websocket"

const server = serve({
  development: { console: true, hmr: true },

  fetch,

  websocket,
})

server.publish("refresh", "")
console.log(`🚀 Server running at ${server.url}`)
