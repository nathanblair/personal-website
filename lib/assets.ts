import { resolve } from "node:path"
import { Glob } from "bun"
import tailwind from "bun-plugin-tailwind"

// Loading each stylesheet as text makes --hot notice when it's edited
for (const file of new Glob("app/**/*.css").scanSync()) {
  await import(resolve(file), { with: { type: "text" } })
}

export async function buildAssets(): Promise<Record<string, Blob | undefined>> {
  const { outputs } = await Bun.build({
    entrypoints: ["./app/styles/index.css"],
    minify: true,
    plugins: [tailwind],
  })

  return {
    "/favicon.svg": Bun.file("./app/assets/favicon.svg"),
    "/index.css": outputs[0],
  }
}
