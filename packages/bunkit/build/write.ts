#!/usr/bin/env bun
import { rm } from "node:fs/promises"
import { dirname } from "node:path"
import { assetsDirectory, workerPath } from "../config/wrangler.ts"
import { build } from "./"

// Writes the site where wrangler.jsonc tells Cloudflare to find it
for (const dir of [assetsDirectory, dirname(workerPath)]) {
  await rm(dir, { force: true, recursive: true })
}

const files = await build()
for (const [path, file] of Object.entries(files)) await Bun.write(path, file)
