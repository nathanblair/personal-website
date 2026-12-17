import type { Component } from "svelte"
import { render } from "svelte/server"
import index from "#assets/index.html" with { type: "text" }

// Bun's types describe every .html import as a page bundle, but this one is text
const template = index as unknown as string

export function renderComponent(
  // biome-ignore lint/suspicious/noExplicitAny: Any Component
  component: Component<any>,
  props: Record<string, unknown> = {},
): string {
  const { body, head } = render(component, { props })
  return template.replace("%head%", () => head).replace("%body%", () => body)
}
