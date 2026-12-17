import type { R2Bucket } from "@cloudflare/workers-types"

export interface Env {
  blogs: R2Bucket
}
