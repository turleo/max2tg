/* eslint-disable no-console */
import { parseArgs } from "util"
import type { Har } from "har-format"
import encoder from "../src/max/encoder"

const { values } = parseArgs({
  allowPositionals: true,
  args: Bun.argv,
  options: {
    file: { type: "string" },
    websocketUrl: { default: "wss://api.oneme.ru/websocket", type: "string" },
  },
  strict: false,
})

if (!values.file) {
  throw new Error("--file required")
}

const file = Bun.file(values.file as string)
const contents = await file.json() as Har
const requests = contents.log.entries
const websockets = requests.filter(request => request.request.url === values.websocketUrl)

for (const websocket of websockets) {
  if (websocket._webSocketMessages === undefined || websocket._webSocketMessages === null) {
    // eslint-disable-next-line no-continue
    continue
  }
  for (const message of websocket._webSocketMessages) {
    const encodedData = message.data
    // eslint-disable-next-line no-magic-numbers
    const date = new Date(message.time * 1000)
    const messageArrayBuffer = Uint8Array.fromBase64(encodedData).buffer
    const decoded = encoder.fromBinary(messageArrayBuffer)
    console.log(date, message.type, decoded)
  }
}
