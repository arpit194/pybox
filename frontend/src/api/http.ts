/**
 * Lightweight typesafe fetch wrapper.
 *
 * Usage:
 *   const data = await http.get<User>("/users/1");
 *   const result = await http.post<ExecuteResponse>("/execute", { code });
 */

const BASE_URL = "http://localhost:8000/api/v1";

// ── Error type ────────────────────────────────────────────────────────────────

export class HttpError extends Error {
  readonly status: number;
  readonly body: string;

  constructor(status: number, body: string) {
    super(`HTTP ${status}: ${body}`);
    this.name = "HttpError";
    this.status = status;
    this.body = body;
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function url(path: string): string {
  return `${BASE_URL}${path}`;
}

const JSON_HEADERS = { "Content-Type": "application/json" };

async function assertOk(res: Response): Promise<void> {
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new HttpError(res.status, body);
  }
}

// ── Core methods ──────────────────────────────────────────────────────────────

async function get<TResponse>(
  path: string,
  signal?: AbortSignal,
): Promise<TResponse> {
  const res = await fetch(url(path), { signal });
  await assertOk(res);
  return res.json() as Promise<TResponse>;
}

async function post<TResponse, TBody = unknown>(
  path: string,
  body: TBody,
  signal?: AbortSignal,
): Promise<TResponse> {
  const res = await fetch(url(path), {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(body),
    signal,
  });
  await assertOk(res);
  return res.json() as Promise<TResponse>;
}

export const http = { get, post };
