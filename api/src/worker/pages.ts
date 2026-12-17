import type { Component } from "svelte"

// Every page in app/pages. Bun fills this in when it runs or bundles this file
const files = import.meta.glob("/app/pages/*.svelte", { eager: true, import: "default" })

// /app/pages/about.svelte is served at /about, and home.svelte at /
export const pages: Record<string, Component> = Object.fromEntries(
  Object.entries(files).map(([file, page]) => {
    const name = file.slice("/app/pages/".length, -".svelte".length)
    return [name === "home" ? "/" : `/${name}`, page as Component]
  }),
)
