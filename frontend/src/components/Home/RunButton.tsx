import { PlayIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type RunButtonProps = {
  onClick: () => void;
  running: boolean;
};

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const shortcut = isMac ? "⌘↵" : "Ctrl↵";

export function RunButton({ onClick, running }: RunButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={running}
      size="lg"
    >
      {running ? (
        <>
          <Spinner className="size-3.5" />
          <span>Running</span>
        </>
      ) : (
        <>
          <PlayIcon weight="fill" />
          <span>Run</span>
          <kbd className="ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono bg-black/20 opacity-70">
            {shortcut}
          </kbd>
        </>
      )}
    </Button>
  );
}
