import index from "@assets/index.html" with { type: "text" }
import type { Component } from "svelte"
import { render } from "svelte/server"

// Bun's types describe every .html import as a page bundle, but this one is text
const template = index as unknown as string

export function renderPage(page: Component): string {
  const { body, head } = render(page)
  return template.replace("%head%", () => head).replace("%body%", () => body)
}
