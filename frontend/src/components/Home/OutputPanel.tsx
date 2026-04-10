import { useEffect, useRef } from "react";
import { CheckCircleIcon, XCircleIcon, CircleNotchIcon, CaretRightIcon, CodeIcon } from "@phosphor-icons/react";
import type { OutputLine } from "../../api/types";

type RunState = "idle" | "running" | "done";

type ExitInfo = { exit_code: number; duration_ms: number };

type OutputPanelProps = {
  lines: OutputLine[];
  exitInfo: ExitInfo | null;
  runState: RunState;
};

function StatusBadge({ exitInfo }: { exitInfo: ExitInfo }) {
  const ok = exitInfo.exit_code === 0;
  return (
    <div className="flex items-center gap-2">
      <span
        className={`
          inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium
          ${ok
            ? "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20"
            : "bg-red-500/10 text-red-400 ring-1 ring-red-500/20"
          }
        `}
      >
        {ok
          ? <CheckCircleIcon size={12} weight="fill" />
          : <XCircleIcon size={12} weight="fill" />
        }
        {ok ? "Success" : "Failed"}
      </span>
      <span className="text-text-faint text-xs font-mono tabular-nums">
        {exitInfo.duration_ms.toFixed(0)}ms
      </span>
    </div>
  );
}

export function OutputPanel({ lines, exitInfo, runState }: OutputPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll as new lines arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  return (
    <div className="flex flex-col h-full bg-bg-panel border-t border-border-ui">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border-ui shrink-0">
        <div className="flex items-center gap-2">
          <CodeIcon size={14} weight="duotone" className="text-text-faint" />
          <span className="text-text-muted text-xs font-semibold uppercase tracking-widest">
            Output
          </span>
        </div>
        <div className="flex items-center gap-2">
          {runState === "running" && (
            <span className="flex items-center gap-1.5 text-text-accent text-xs">
              <CircleNotchIcon size={12} weight="bold" className="animate-spin" />
              Running
            </span>
          )}
          {exitInfo && <StatusBadge exitInfo={exitInfo} />}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-4 py-3 font-mono text-[13px] leading-relaxed">
        {runState === "idle" && (
          <div className="flex items-center gap-2 text-text-faint select-none">
            <CaretRightIcon size={13} weight="bold" />
            <span>Run your script to see output here.</span>
          </div>
        )}

        {(runState === "running" || runState === "done") && lines.length === 0 && runState === "done" && (
          <span className="text-text-faint italic">No output produced.</span>
        )}

        {lines.map((line, i) => (
          <pre
            key={i}
            className={`whitespace-pre-wrap break-words ${
              line.stream === "stderr" ? "text-text-stderr" : "text-text-stdout"
            }`}
          >
            {line.text}
          </pre>
        ))}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
