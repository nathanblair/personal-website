import page from "./index.html" with { type: "text" }

export function errorPage(error: unknown): Response {
  const message = Bun.inspect(error)
  const response = new Response(page as unknown as string, {
    headers: { "content-type": "text/html; charset=utf-8" },
    status: 500,
  })

  return new HTMLRewriter()
    .on("pre", { element: (pre) => void pre.setInnerContent(message) })
    .transform(response)
}
