// FastAPI emits UTF-8 SSE frames with one JSON data line per event.
export async function* chatEvents(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      buffer += decoder.decode(chunk.value, { stream: true })
      buffer = buffer.replace(/\r\n/g, '\n')
      let end: number
      while ((end = buffer.indexOf('\n\n')) >= 0) {
        const frame = buffer.slice(0, end).split('\n')
        buffer = buffer.slice(end + 2)
        const event = frame.find(line => line.startsWith('event:'))?.slice(6).trim()
        const data = frame.find(line => line.startsWith('data:'))?.slice(5)
        if (event && data) yield { event, data: JSON.parse(data) }
      }
    }
  } finally {
    await reader.cancel()
    reader.releaseLock()
  }
}
