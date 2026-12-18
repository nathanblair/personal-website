import type { Files } from "#lib/build"
import { build } from "#lib/build"
import wrangler from "../../../wrangler.jsonc"
import type { Env } from "../worker/env.ts"
import { failed, forward } from "./fetch.ts"
import { routes } from "./routes.ts"
import { load, type Worker } from "./worker.ts"

// Builds the site in memory, and returns the static routes and request handler to serve it with
export async function rebuild(env: Env) {
  let files: Files
  try {
    files = await build({ sourcemap: "inline" })
  } catch (error) {
    return failure(error)
  }

  const bundle = files[wrangler.main]
  if (!bundle) return failure(new Error(`The build has no Worker at ${wrangler.main}`))

  let worker: Worker
  try {
    worker = await load(bundle)
  } catch (error) {
    return failure(error)
  }

  return { fetch: forward(worker, env), routes: await routes(files) }
}

// No static routes, so every request reaches the error page
function failure(error: unknown) {
  console.error(error)
  return { fetch: failed(error), routes: {} }
}
