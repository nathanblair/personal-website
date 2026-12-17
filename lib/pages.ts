import { resolve } from "node:path"
import { type BunPlugin, Glob, plugin } from "bun"

const folder = resolve("app/pages")

export const pages: BunPlugin = {
  name: "pages",
  setup(build) {
    build.onResolve({ filter: /^site\.pages$/ }, ({ path }) => ({
      namespace: "site",
      path,
    }))

    build.onLoad({ filter: /.*/, namespace: "site" }, () => {
      const names = [...new Glob("*.svelte").scanSync(folder)].map((file) =>
        file.replace(".svelte", ""),
      )
      const imports = names.map(
        (name, i) =>
          `import page${i} from ${JSON.stringify(resolve(folder, `${name}.svelte`))}`,
      )
      const routes = names.map(
        (name, i) => `${JSON.stringify(name === "home" ? "/" : `/${name}`)}: page${i}`,
      )

      return {
        contents: `${imports.join("\n")}\nexport const pages = { ${routes.join(", ")} }`,
        loader: "js",
      }
    })
  },
}

plugin(pages)
