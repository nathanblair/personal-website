import { join } from "node:path"
import { Glob } from "bun"
import { assetsDirectory } from "../config/wrangler.ts"
import type { Files } from "./files.ts"

const folder = "app/static"

// Every file in app/static, served unchanged at the same path
export function copyStatic(): Files {
  const paths = [...new Glob("**/*").scanSync(folder)]

  const entries = paths.map((path) => [
    join(assetsDirectory, path),
    Bun.file(join(folder, path)),
  ])

  return Object.fromEntries(entries)
}
