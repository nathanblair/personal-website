import type { Env } from "../worker/env.ts"
import { errorPage } from "./error"
import { withRefresh } from "./refresh"
import type { Worker } from "./worker.ts"

// After a successful build: requests that match no static file go to the Worker
export function forward(worker: Worker, env: Env) {
  return async (request: Request) => {
    const response = await worker.fetch(request, env)
    console.log(response.status, request.method, new URL(request.url).pathname)
    return withRefresh(response)
  }
}

// After a failed build: every request gets the error page
export function failed(error: unknown) {
  return () => withRefresh(errorPage(error))
}
