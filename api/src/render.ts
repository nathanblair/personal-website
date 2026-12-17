import index from "@assets/index.html" with { type: "text" }
import type { Component } from "svelte"
import { render } from "svelte/server"

// Bun's types describe every .html import as a page bundle, but this one is text
const template = index as unknown as string

export function renderPage(
  // biome-ignore lint/suspicious/noExplicitAny: Any Component
  page: Component<any>,
  props: Record<string, unknown> = {},
): string {
  const { body, head } = render(page, { props })
  return template.replace("%head%", () => head).replace("%body%", () => body)
}
