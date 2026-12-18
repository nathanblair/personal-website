import template from "bunkit:template" with { type: "text" }
import type { Component } from "svelte"
import { render } from "svelte/server"

// Whether Svelte's head output contains a <title> element
async function hasTitle(head: string): Promise<boolean> {
  let found = false
  await new HTMLRewriter()
    .on("title", {
      element: () => {
        found = true
      },
    })
    .transform(new Response(head))
    .text()
  return found
}

// Renders a page component into the site's template, as a complete HTML response
export async function renderComponent(
  // biome-ignore lint/suspicious/noExplicitAny: Any Component
  component: Component<any>,
  props: Record<string, unknown> = {},
): Promise<Response> {
  const { body, head } = render(component, { props })

  // A <title> in the page's <svelte:head> replaces the template's default title
  const replaceTitle = await hasTitle(head)

  return new HTMLRewriter()
    .on("title", {
      element: (title) => {
        if (replaceTitle) title.remove()
      },
    })
    .on("head", { element: (element) => void element.append(head, { html: true }) })
    .on("body", { element: (element) => void element.append(body, { html: true }) })
    .transform(
      new Response(template, { headers: { "content-type": "text/html; charset=utf-8" } }),
    )
}
