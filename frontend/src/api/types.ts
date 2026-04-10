export type ExecuteRequest = {
  code: string;
  packages?: string[];
};

export type ExecuteResponse = {
  stdout: string;
  stderr: string;
  exit_code: number;
  duration_ms: number;
};

export type OutputLine = { stream: "stdout" | "stderr"; text: string };
