import type { Monaco } from "@monaco-editor/react";
import type { editor, Position, languages } from "monaco-editor";

type RawMessage = {
  jsonrpc: "2.0";
  id?: number;
  method?: string;
  params?: unknown;
  result?: unknown;
  error?: unknown;
};

type Pending = {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
  timer: ReturnType<typeof setTimeout>;
};

/**
 * Minimal LSP client over a plain WebSocket.
 *
 * The backend proxy (FastAPI /api/v1/lsp) strips/adds Content-Length framing
 * so this class only deals with raw JSON-RPC strings.
 */
export class PylspClient {
  private ws: WebSocket;
  private nextId = 0;
  private pending = new Map<number, Pending>();
  private docVersion = 0;
  private editor: editor.IStandaloneCodeEditor;
  private monaco: Monaco;

  constructor(
    url: string,
    editor: editor.IStandaloneCodeEditor,
    monaco: Monaco,
  ) {
    this.editor = editor;
    this.monaco = monaco;
    this.ws = new WebSocket(url);
    this.ws.onmessage = (e) => this.onMessage(e.data as string);
    this.ws.onopen = () => this.handshake();
  }

  // ── Low-level send ────────────────────────────────────────────────────────

  private send(msg: object) {
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  private notify(method: string, params: unknown) {
    this.send({ jsonrpc: "2.0", method, params });
  }

  private request<T>(method: string, params: unknown, timeoutMs = 4000): Promise<T> {
    const id = ++this.nextId;
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`LSP ${method} timed out`));
      }, timeoutMs);
      this.pending.set(id, {
        resolve: resolve as (v: unknown) => void,
        reject,
        timer,
      });
      this.send({ jsonrpc: "2.0", id, method, params });
    });
  }

  // ── Incoming messages ─────────────────────────────────────────────────────

  private onMessage(raw: string) {
    let msg: RawMessage;
    try {
      msg = JSON.parse(raw) as RawMessage;
    } catch {
      return;
    }

    if (msg.id !== undefined && this.pending.has(msg.id)) {
      const p = this.pending.get(msg.id)!;
      this.pending.delete(msg.id);
      clearTimeout(p.timer);
      if (msg.error) p.reject(msg.error);
      else p.resolve(msg.result);
      return;
    }

    if (msg.method === "textDocument/publishDiagnostics") {
      this.applyDiagnostics(msg.params as DiagnosticsParams);
    }
  }

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  private async handshake() {
    // pylsp can take several seconds to boot — use a generous timeout
    await this.request("initialize", {
      processId: null,
      rootUri: null,
      capabilities: {
        textDocument: {
          completion: { completionItem: { snippetSupport: false } },
          hover: {},
          publishDiagnostics: {},
        },
      },
    }, 15_000);

    this.notify("initialized", {});

    const model = this.editor.getModel()!;
    this.notify("textDocument/didOpen", {
      textDocument: {
        uri: model.uri.toString(),
        languageId: "python",
        version: (this.docVersion = 1),
        text: model.getValue(),
      },
    });

    model.onDidChangeContent(() => {
      this.notify("textDocument/didChange", {
        textDocument: {
          uri: model.uri.toString(),
          version: ++this.docVersion,
        },
        contentChanges: [{ text: model.getValue() }],
      });
    });
  }

  // ── Diagnostics ───────────────────────────────────────────────────────────

  private applyDiagnostics(params: DiagnosticsParams) {
    const model = this.editor.getModel();
    if (!model) return;
    this.monaco.editor.setModelMarkers(
      model,
      "pylsp",
      params.diagnostics.map((d) => ({
        severity:
          d.severity === 1
            ? this.monaco.MarkerSeverity.Error
            : this.monaco.MarkerSeverity.Warning,
        startLineNumber: d.range.start.line + 1,
        startColumn: d.range.start.character + 1,
        endLineNumber: d.range.end.line + 1,
        endColumn: d.range.end.character + 1,
        message: d.message,
        source: "pylsp",
      })),
    );
  }

  // ── Completions ───────────────────────────────────────────────────────────

  async completions(
    position: Position,
  ): Promise<languages.CompletionItem[]> {
    const model = this.editor.getModel()!;
    const word = model.getWordUntilPosition(position);
    const range = {
      startLineNumber: position.lineNumber,
      endLineNumber: position.lineNumber,
      startColumn: word.startColumn,
      endColumn: word.endColumn,
    };

    let result: LspCompletionResult;
    try {
      result = await this.request<LspCompletionResult>("textDocument/completion", {
        textDocument: { uri: model.uri.toString() },
        position: { line: position.lineNumber - 1, character: position.column - 1 },
      });
    } catch {
      return [];
    }

    const items: LspCompletionItem[] = Array.isArray(result)
      ? result
      : (result?.items ?? []);

    return items.map((item) => ({
      label: item.label,
      kind: (item.kind ?? 1) as languages.CompletionItemKind,
      insertText: item.insertText ?? item.label,
      documentation: typeof item.documentation === "string"
        ? item.documentation
        : item.documentation?.value,
      range,
    }));
  }

  // ── Hover ─────────────────────────────────────────────────────────────────

  async hover(position: Position): Promise<string | null> {
    const model = this.editor.getModel()!;
    let result: LspHoverResult | null;
    try {
      result = await this.request<LspHoverResult | null>("textDocument/hover", {
        textDocument: { uri: model.uri.toString() },
        position: { line: position.lineNumber - 1, character: position.column - 1 },
      });
    } catch {
      return null;
    }

    if (!result?.contents) return null;
    const c = result.contents;
    if (typeof c === "string") return c;
    if (Array.isArray(c)) {
      return c.map((x) => (typeof x === "string" ? x : x.value)).join("\n\n");
    }
    return c.value ?? null;
  }

  // ── Environment ──────────────────────────────────────────────────────────

  /**
   * Tell pylsp/jedi to use a specific Python interpreter for analysis.
   * Call this after packages are installed so completions work for those packages.
   */
  setEnvironment(pythonPath: string) {
    this.notify("workspace/didChangeConfiguration", {
      settings: {
        pylsp: {
          plugins: {
            jedi: { environment: pythonPath },
          },
        },
      },
    });
  }

  // ── Cleanup ───────────────────────────────────────────────────────────────

  dispose() {
    for (const p of this.pending.values()) {
      clearTimeout(p.timer);
      p.reject(new Error("PylspClient disposed"));
    }
    this.pending.clear();
    this.ws.close();
  }
}

// ── LSP response shapes (just enough for what we use) ─────────────────────

type LspRange = { start: LspPosition; end: LspPosition };
type LspPosition = { line: number; character: number };

type DiagnosticsParams = {
  diagnostics: Array<{
    range: LspRange;
    severity: number;
    message: string;
  }>;
};

type LspCompletionItem = {
  label: string;
  kind?: number;
  insertText?: string;
  documentation?: string | { kind: string; value: string };
};

type LspCompletionResult =
  | LspCompletionItem[]
  | { items: LspCompletionItem[]; isIncomplete: boolean }
  | null;

type LspHoverResult = {
  contents:
    | string
    | { value: string }
    | Array<string | { value: string }>;
} | null;
