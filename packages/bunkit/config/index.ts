import type { BunPlugin } from "bun"

export type Config = {
  // Bun plugins for compiling the stylesheets, such as bun-plugin-tailwind
  plugins?: BunPlugin[]
}

// The bunkit.config.ts, from the folder the build runs in. Without one, bunkit uses no plugins
const path = `${process.cwd()}/bunkit.config.ts`
const found = await Bun.file(path).exists()

export const config: Config = found ? (await import(path)).default : {}
