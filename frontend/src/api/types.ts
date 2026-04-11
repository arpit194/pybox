export type ExecuteRequest = {
  code: string;
  packages?: string[];
};

export type InstallRequest = {
  packages: string[];
};

// SSE events streamed from POST /execute/ and POST /install/
export type SseStatusEvent = { type: "status"; msg: string };
export type SseStdoutEvent = { type: "stdout"; text: string };
export type SseStderrEvent = { type: "stderr"; text: string };
export type SseDoneEvent = {
  type: "done";
  // Present on execute
  exit_code?: number;
  duration_ms?: number;
  // Present when packages were used (execute) or always (install)
  python_path?: string;
};
export type SseErrorEvent = { type: "error"; msg: string };

export type SseEvent =
  | SseStatusEvent
  | SseStdoutEvent
  | SseStderrEvent
  | SseDoneEvent
  | SseErrorEvent;

export type OutputLine = { stream: "stdout" | "stderr" | "status"; text: string };
