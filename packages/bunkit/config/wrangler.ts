type WranglerConfig = {
  main?: string
  assets?: {
    directory?: string
  }
}

const wrangler: WranglerConfig = (await import(`${process.cwd()}/wrangler.jsonc`)).default

if (!wrangler.main)
  throw new Error("wrangler.jsonc needs main: where bunkit writes the Worker")
if (!wrangler.assets?.directory)
  throw new Error(
    "wrangler.jsonc needs assets.directory: where bunkit writes static files",
  )

export const workerPath = wrangler.main
export const assetsDirectory = wrangler.assets.directory
