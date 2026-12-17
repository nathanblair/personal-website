export const websocket = {
  message(_ws: Bun.ServerWebSocket, _message: string | Buffer<ArrayBuffer>) {},
  open(ws: Bun.ServerWebSocket) {
    ws.subscribe("refresh")
  },
}
