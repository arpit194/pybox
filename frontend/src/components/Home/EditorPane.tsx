import { useEffect, useRef } from "react";
import MonacoEditor from "@monaco-editor/react";
import type { Monaco } from "@monaco-editor/react";
import type { editor, Position } from "monaco-editor";
import { useTheme } from "@arpit194/themeforge";
import { PylspClient } from "./PylspClient";

type EditorPaneProps = {
  value: string;
  onChange: (value: string) => void;
  onClientReady?: (client: PylspClient) => void;
};

export function EditorPane({ value, onChange, onClientReady }: EditorPaneProps) {
  const { isDark } = useTheme();
  const clientRef = useRef<PylspClient | null>(null);

  useEffect(() => {
    return () => {
      clientRef.current?.dispose();
      clientRef.current = null;
    };
  }, []);

  function onMount(editorInstance: editor.IStandaloneCodeEditor, monaco: Monaco) {
    const client = new PylspClient(
      "ws://localhost:8000/api/v1/lsp",
      editorInstance,
      monaco,
    );
    clientRef.current = client;
    onClientReady?.(client);

    monaco.languages.registerCompletionItemProvider("python", {
      triggerCharacters: [".", " ", "("],
      provideCompletionItems: async (_model: editor.ITextModel, position: Position) =>
        ({ suggestions: await client.completions(position) }),
    });

    monaco.languages.registerHoverProvider("python", {
      provideHover: async (_model: editor.ITextModel, position: Position) => {
        const text = await client.hover(position);
        if (!text) return null;
        return { contents: [{ value: `\`\`\`python\n${text}\n\`\`\`` }] };
      },
    });
  }

  return (
    <MonacoEditor
      value={value}
      language="python"
      theme={isDark ? "vs-dark" : "vs"}
      onChange={(v) => onChange(v ?? "")}
      onMount={onMount}
      options={{
        fontSize: 14,
        lineHeight: 22,
        fontFamily: "'Fira Code', 'JetBrains Mono', 'Cascadia Code', monospace",
        fontLigatures: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        lineNumbers: "on",
        renderLineHighlight: "line",
        tabSize: 4,
        insertSpaces: true,
        wordWrap: "on",
        padding: { top: 20, bottom: 20 },
        smoothScrolling: true,
        cursorBlinking: "phase",
        cursorSmoothCaretAnimation: "on",
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: true },
        renderWhitespace: "none",
        scrollbar: {
          verticalScrollbarSize: 6,
          horizontalScrollbarSize: 6,
        },
      }}
    />
  );
}
