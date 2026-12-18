import refresh from "./index.html" with { type: "text" }

const topic = "refresh"

// The socket each page opens. Pages subscribe to reload messages when they connect
export const routes = {
  "/refresh": (request: Request, server: Bun.Server<undefined>) =>
    server.upgrade(request)
      ? undefined
      : new Response("Expected a WebSocket", { status: 400 }),
}

export const websocket = {
  message() {},
  open(socket: Bun.ServerWebSocket<undefined>) {
    socket.subscribe(topic)
  },
}

// Adds the reload script to the end of an HTML page's body, and returns other responses unchanged
export function withRefresh(response: Response): Response {
  if (!response.headers.get("content-type")?.startsWith("text/html")) return response

  return new HTMLRewriter()
    .on("body", {
      element: (body) => void body.append(refresh as unknown as string, { html: true }),
    })
    .transform(response)
}

// Tells every open page to reload
export function reload(server: Bun.Server<undefined>) {
  server.publish(topic, "")
}
