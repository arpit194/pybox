import { PlayIcon, CircleNotchIcon } from "@phosphor-icons/react";

type RunButtonProps = {
  onClick: () => void;
  running: boolean;
};

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const shortcut = isMac ? "⌘↵" : "Ctrl↵";

export function RunButton({ onClick, running }: RunButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={running}
      className="
        flex items-center gap-2 px-3.5 py-1.5
        rounded-lg text-sm font-semibold
        bg-bg-action text-text-on-action
        hover:bg-bg-action-hover active:bg-bg-action-active
        disabled:opacity-50 disabled:cursor-not-allowed
        transition-all duration-150 cursor-pointer
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus
        shadow-sm
      "
    >
      {running ? (
        <>
          <CircleNotchIcon size={14} weight="bold" className="animate-spin" />
          <span>Running</span>
        </>
      ) : (
        <>
          <PlayIcon size={14} weight="fill" />
          <span>Run</span>
          <kbd className="ml-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono bg-black/20 text-text-on-action/70">
            {shortcut}
          </kbd>
        </>
      )}
    </button>
  );
}
