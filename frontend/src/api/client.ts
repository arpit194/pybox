import type { ExecuteRequest, InstallRequest, SseEvent } from "./types";

const BASE_URL = "http://localhost:8000/api/v1";

async function* streamSse(path: string, body: unknown, signal?: AbortSignal): AsyncGenerator<SseEvent> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";

    for (const part of parts) {
      const line = part.trim();
      if (line.startsWith("data: ")) {
        try {
          yield JSON.parse(line.slice(6)) as SseEvent;
        } catch {
          // skip malformed chunk
        }
      }
    }
  }
}

export const api = {
  execute: (body: ExecuteRequest, signal?: AbortSignal) =>
    streamSse("/execute/", body, signal),

  install: (body: InstallRequest, signal?: AbortSignal) =>
    streamSse("/install/", body, signal),
};
