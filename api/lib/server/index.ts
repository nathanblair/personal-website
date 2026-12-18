import { watch } from "node:fs"
import { serve } from "bun"
import { getPlatformProxy } from "wrangler"
import type { Env } from "../worker/env.ts"
import { rebuild } from "./rebuild.ts"
import * as refresh from "./refresh"

// Server options for the latest build, with the refresh socket added
async function config() {
  const { fetch, routes } = await rebuild(env)

  return {
    development: { console: true },
    fetch,
    routes: { ...refresh.routes, ...routes },
    websocket: refresh.websocket,
  }
}

async function update() {
  if (running) {
    pending = true
    return
  }

  running = true

  do {
    pending = false
    server.reload(await config())
    refresh.reload(server)
  } while (pending)

  running = false
}

// Bindings from wrangler.jsonc, backed by the local data in .wrangler/state
const { env } = await getPlatformProxy<Env>()

const server = serve(await config())

// One save can report several changes, so changes during a rebuild cause one more rebuild after it
let running = false
let pending = false

for (const dir of ["app", "api", "lib"]) watch(dir, { recursive: true }, update)
console.log(`🚀 Server running at ${server.url}`)
