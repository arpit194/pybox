import { CheckCircleIcon, XCircleIcon, CaretRightIcon } from "@phosphor-icons/react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import type { OutputLine } from "../../api/types";

type RunState = "idle" | "running" | "done";
type ExitInfo = { exit_code: number; duration_ms: number };

type OutputPanelProps = {
  lines: OutputLine[];
  exitInfo: ExitInfo | null;
  runState: RunState;
  statusMsg?: string;
};

function StatusBadge({ exitInfo }: { exitInfo: ExitInfo }) {
  const ok = exitInfo.exit_code === 0;
  return (
    <div className="flex items-center gap-2">
      <Badge variant={ok ? "secondary" : "destructive"}>
        {ok ? <CheckCircleIcon weight="fill" /> : <XCircleIcon weight="fill" />}
        {ok ? "Success" : "Failed"}
      </Badge>
      <span className="text-text-neutral-disabled text-[11px] font-mono tabular-nums">
        {exitInfo.duration_ms.toFixed(0)}ms
      </span>
    </div>
  );
}

function OutputLines({ lines }: { lines: OutputLine[] }) {
  return (
    <div className="px-4 py-3 font-mono text-[13px] leading-relaxed">
      {lines.map((line, i) => (
        <pre key={i} className={`whitespace-pre-wrap wrap-break-word ${line.stream === "stderr" ? "text-text-error" : "text-text-neutral"}`}>
          {line.text}
        </pre>
      ))}
    </div>
  );
}

export function OutputPanel({ lines, exitInfo, runState, statusMsg }: OutputPanelProps) {
  const stdoutLines = lines.filter(l => l.stream === "stdout");
  const stderrLines = lines.filter(l => l.stream === "stderr");
  const statusLines = lines.filter(l => l.stream === "status");

  return (
    <div className="flex flex-col h-full bg-bg-container">
      <Tabs defaultValue="output">

        {/* Tab bar row — tabs left, status right */}
        <div className="flex items-center justify-between border-t border-b border-border-neutral shrink-0 px-2">
          <TabsList variant="line">
            <TabsTrigger value="output">
              Output
              {stdoutLines.length > 0 && (
                <span className="text-[10px] text-text-neutral-disabled tabular-nums">{stdoutLines.length}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="errors">
              Errors
              {stderrLines.length > 0 && (
                <span className="size-1.5 rounded-full bg-bg-error inline-block" />
              )}
            </TabsTrigger>
            <TabsTrigger value="status">Status</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2 pr-1">
            {runState === "running" && (
              <span className="flex items-center gap-1.5 text-text-primary text-[11px]">
                <Spinner className="size-3" />
                {statusMsg || "Running…"}
              </span>
            )}
            {exitInfo && <StatusBadge exitInfo={exitInfo} />}
          </div>
        </div>

        <TabsContent value="output">
          <ScrollArea className="h-full">
            {runState === "idle" ? (
              <div className="flex items-center gap-2 px-4 py-3 text-text-neutral-disabled select-none font-mono text-[13px]">
                <CaretRightIcon size={13} weight="bold" />
                <span>Run your script to see output here.</span>
              </div>
            ) : stdoutLines.length === 0 ? (
              <p className="px-4 py-3 text-text-neutral-disabled italic text-[13px] font-mono">No output produced.</p>
            ) : (
              <OutputLines lines={stdoutLines} />
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="errors">
          <ScrollArea className="h-full">
            {stderrLines.length === 0
              ? <p className="px-4 py-3 text-text-neutral-disabled italic text-[13px] font-mono">No errors.</p>
              : <OutputLines lines={stderrLines} />
            }
          </ScrollArea>
        </TabsContent>

        <TabsContent value="status">
          <ScrollArea className="h-full">
            {statusLines.length === 0
              ? <p className="px-4 py-3 text-text-neutral-disabled italic text-[13px] font-mono">No status messages.</p>
              : (
                <div className="px-4 py-3 font-mono text-[13px] leading-relaxed">
                  {statusLines.map((line, i) => (
                    <div key={i} className="text-text-neutral-disabled italic text-xs py-0.5">{line.text}</div>
                  ))}
                </div>
              )
            }
          </ScrollArea>
        </TabsContent>

      </Tabs>
    </div>
  );
}
