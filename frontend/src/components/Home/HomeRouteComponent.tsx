import { useState, useEffect, useRef } from "react";
import { BracketsCurlyIcon, FilePyIcon, SunIcon, MoonIcon } from "@phosphor-icons/react";
import { useTheme } from "@arpit194/themeforge";
import { toast } from "sonner";
import { api } from "../../api/client";
import type { OutputLine } from "../../api/types";
import { useColorScheme } from "../../colorScheme";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { EditorPane } from "./EditorPane";
import { OutputPanel } from "./OutputPanel";
import { PackageInput, type InstallState } from "./PackageInput";
import { RunButton } from "./RunButton";
import type { PylspClient } from "./PylspClient";

type RunState = "idle" | "running" | "done";
type ExitInfo = { exit_code: number; duration_ms: number };

const DEFAULT_CODE = `# Welcome to PyBox!
print("Hello, world!")
`;

export function HomeRouteComponent() {
  const { isDark } = useTheme();
  const { toggleColorScheme } = useColorScheme();
  const [code, setCode] = useState(DEFAULT_CODE);
  const [packages, setPackages] = useState<string[]>([]);
  const [lines, setLines] = useState<OutputLine[]>([]);
  const [exitInfo, setExitInfo] = useState<ExitInfo | null>(null);
  const [runState, setRunState] = useState<RunState>("idle");
  const [statusMsg, setStatusMsg] = useState("");
  const [installState, setInstallState] = useState<InstallState>("idle");

  const abortRef = useRef<AbortController | null>(null);
  const installAbortRef = useRef<AbortController | null>(null);
  const pylspRef = useRef<PylspClient | null>(null);

  useEffect(() => {
    setInstallState("idle");
  }, [packages]);

  function onClientReady(client: PylspClient) {
    pylspRef.current = client;
  }

  async function handleInstall() {
    if (!packages.length || installState === "installing") return;

    installAbortRef.current?.abort();
    installAbortRef.current = new AbortController();
    setInstallState("installing");

    try {
      for await (const event of api.install({ packages }, installAbortRef.current.signal)) {
        if (event.type === "done" && event.python_path) {
          pylspRef.current?.setEnvironment(event.python_path);
          setInstallState("done");
          toast.success("Packages installed");
        } else if (event.type === "error") {
          setInstallState("error");
          toast.error("Installation failed");
        }
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setInstallState("error");
      toast.error("Installation failed");
    }
  }

  async function handleRun() {
    if (runState === "running") return;

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLines([]);
    setExitInfo(null);
    setStatusMsg("");
    setRunState("running");

    try {
      for await (const event of api.execute({ code, packages }, abortRef.current.signal)) {
        if (event.type === "status") {
          setStatusMsg(event.msg);
          setLines(prev => [...prev, { stream: "status", text: event.msg }]);
        } else if (event.type === "stdout") {
          setLines(prev => [...prev, { stream: "stdout", text: event.text }]);
        } else if (event.type === "stderr") {
          setLines(prev => [...prev, { stream: "stderr", text: event.text }]);
        } else if (event.type === "done") {
          if (event.exit_code !== undefined && event.duration_ms !== undefined) {
            setExitInfo({ exit_code: event.exit_code, duration_ms: event.duration_ms });
          }
          if (event.python_path) {
            pylspRef.current?.setEnvironment(event.python_path);
            setInstallState("done");
          }
          setRunState("done");
        } else if (event.type === "error") {
          setLines(prev => [...prev, { stream: "stderr", text: event.msg }]);
          setExitInfo({ exit_code: 1, duration_ms: 0 });
          setRunState("done");
        }
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setLines(prev => [...prev, { stream: "stderr", text: "Failed to reach backend." }]);
      setExitInfo({ exit_code: 1, duration_ms: 0 });
      setRunState("done");
    } finally {
      setRunState(prev => (prev === "running" ? "done" : prev));
    }
  }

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
    <div className="flex flex-col h-screen bg-bg-surface">
      {/* Header */}
      <header className="flex items-center justify-between px-4 h-12 border-b border-border-neutral bg-bg-surface shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center size-7 rounded-lg bg-bg-primary">
            <BracketsCurlyIcon size={14} weight="bold" className="text-text-on-primary" />
          </div>
          <span className="text-text-neutral font-semibold text-[15px] tracking-tight">
            PyBox
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="outline" className="hidden sm:inline-flex">
            <FilePyIcon size={13} weight="duotone" className="text-text-primary" />
            Python
          </Badge>

          <Tooltip>
            <Button
              variant="ghost"
              size="icon"
              render={<TooltipTrigger aria-label="Toggle color scheme" />}
              onClick={toggleColorScheme}
            >
              {isDark ? <SunIcon size={14} weight="duotone" /> : <MoonIcon size={14} weight="duotone" />}
            </Button>
            <TooltipContent>{isDark ? "Light mode" : "Dark mode"}</TooltipContent>
          </Tooltip>

          <RunButton onClick={handleRun} running={runState === "running"} />
        </div>
      </header>

      {/* Package input strip */}
      <PackageInput
        packages={packages}
        onChange={setPackages}
        disabled={runState === "running"}
        installState={installState}
        onInstall={handleInstall}
      />

      {/* Resizable editor / output split */}
      <ResizablePanelGroup orientation="vertical" className="flex-1 overflow-hidden">
        <ResizablePanel defaultSize={62} minSize={20}>
          <EditorPane value={code} onChange={setCode} onClientReady={onClientReady} />
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={38} minSize={15}>
          <OutputPanel
            lines={lines}
            exitInfo={exitInfo}
            runState={runState}
            statusMsg={statusMsg}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
