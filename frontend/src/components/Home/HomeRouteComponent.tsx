import { useState, useEffect, useRef } from "react";
import { BracketsCurlyIcon, FilePyIcon } from "@phosphor-icons/react";
import { api } from "../../api/client";
import type { OutputLine } from "../../api/types";
import { EditorPane } from "./EditorPane";
import { OutputPanel } from "./OutputPanel";
import { PackageInput } from "./PackageInput";
import { RunButton } from "./RunButton";

type RunState = "idle" | "running" | "done";
type ExitInfo = { exit_code: number; duration_ms: number };

const DEFAULT_CODE = `# Welcome to PyBox!
print("Hello, world!")
`;

export function HomeRouteComponent() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [packages, setPackages] = useState<string[]>([]);
  const [lines, setLines] = useState<OutputLine[]>([]);
  const [exitInfo, setExitInfo] = useState<ExitInfo | null>(null);
  const [runState, setRunState] = useState<RunState>("idle");

  // Track in-flight stream so we can abort on re-run
  const abortRef = useRef<AbortController | null>(null);

  async function handleRun() {
    if (runState === "running") return;

    // Cancel any previous in-flight request
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLines([]);
    setExitInfo(null);
    setRunState("running");

    try {
      const result = await api.execute({ code, packages }, abortRef.current.signal);
      const newLines: OutputLine[] = [];
      if (result.stdout) newLines.push({ stream: "stdout", text: result.stdout });
      if (result.stderr) newLines.push({ stream: "stderr", text: result.stderr });
      setLines(newLines);
      setExitInfo({ exit_code: result.exit_code, duration_ms: result.duration_ms });
      setRunState("done");
    } catch {
      setLines([{ stream: "stderr", text: "Failed to reach backend." }]);
      setExitInfo({ exit_code: 1, duration_ms: 0 });
      setRunState("done");
    }
  }

  // Cmd+Enter / Ctrl+Enter to run.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleRun();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleRun]);

  return (
    <div className="flex flex-col h-screen bg-bg-base">
      {/* Header */}
      <header className="flex items-center justify-between px-4 h-12 border-b border-border-ui bg-bg-base shrink-0">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center size-7 rounded-lg bg-bg-action">
            <BracketsCurlyIcon size={14} weight="bold" className="text-text-on-action" />
          </div>
          <span className="text-text-base font-semibold text-[15px] tracking-tight">
            PyBox
          </span>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-bg-action-subtle border border-border-ui text-text-faint text-xs font-medium">
            <FilePyIcon size={13} weight="duotone" className="text-text-accent" />
            <span>Python</span>
          </div>
          <RunButton onClick={handleRun} running={runState === "running"} />
        </div>
      </header>

      {/* Editor + Output */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex-1 overflow-hidden bg-bg-editor">
          <EditorPane value={code} onChange={setCode} />
        </div>
        <PackageInput
          packages={packages}
          onChange={setPackages}
          disabled={runState === "running"}
        />
        <div className="h-72 shrink-0">
          <OutputPanel lines={lines} exitInfo={exitInfo} runState={runState} />
        </div>
      </div>
    </div>
  );
}
