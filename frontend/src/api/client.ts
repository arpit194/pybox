import { http } from "./http";
import type { ExecuteRequest, ExecuteResponse } from "./types";

export const api = {
  /** Run a script and return the full result once complete. */
  execute: (body: ExecuteRequest, signal?: AbortSignal) =>
    http.post<ExecuteResponse>("/execute", body, signal),
};
