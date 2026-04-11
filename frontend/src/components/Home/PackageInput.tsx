import { useRef, useState } from "react";
import { PackageIcon, XIcon, CheckIcon, WarningIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export type InstallState = "idle" | "installing" | "done" | "error";

type PackageInputProps = {
  packages: string[];
  onChange: (packages: string[]) => void;
  disabled?: boolean;
  installState: InstallState;
  onInstall: () => void;
};

export function PackageInput({ packages, onChange, disabled, installState, onInstall }: PackageInputProps) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function addPackage(raw: string) {
    const name = raw.trim();
    if (!name || packages.includes(name)) {
      setDraft("");
      return;
    }
    onChange([...packages, name]);
    setDraft("");
  }

  function removePackage(name: string) {
    onChange(packages.filter((p) => p !== name));
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addPackage(draft);
    } else if (e.key === "Backspace" && draft === "" && packages.length > 0) {
      removePackage(packages[packages.length - 1]);
    }
  }

  const canInstall = packages.length > 0 && installState !== "installing" && !disabled;

  const installVariant =
    installState === "error" ? "destructive" :
    installState === "done" ? "secondary" :
    "outline";

  return (
    <div
      className="flex items-center gap-2 px-3 h-9 border-b border-border-neutral bg-bg-surface shrink-0 cursor-text"
      onClick={() => inputRef.current?.focus()}
    >
      <PackageIcon size={13} weight="duotone" className="text-text-neutral-disabled shrink-0" />

      <div className="flex items-center gap-1.5 flex-wrap flex-1 min-w-0">
        {packages.map((pkg) => (
          <Badge key={pkg} variant="outline">
            {pkg}
            {!disabled && installState !== "installing" && (
              <button
                onClick={(e) => { e.stopPropagation(); removePackage(pkg); }}
                className="text-text-neutral-disabled hover:text-text-neutral transition-colors"
                aria-label={`Remove ${pkg}`}
              >
                <XIcon size={10} weight="bold" />
              </button>
            )}
          </Badge>
        ))}

        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => { if (draft) addPackage(draft); }}
          disabled={disabled || installState === "installing"}
          placeholder={packages.length === 0 ? "Add packages (e.g. numpy, requests)…" : ""}
          className="flex-1 min-w-24 bg-transparent text-[12px] text-text-neutral-subtle placeholder:text-text-neutral-disabled outline-none font-mono disabled:opacity-50"
          spellCheck={false}
        />
      </div>

      {packages.length > 0 && (
        <Button
          variant={installVariant}
          size="sm"
          onClick={(e) => { e.stopPropagation(); if (canInstall) onInstall(); }}
          disabled={!canInstall}
        >
          {installState === "installing" && <Spinner className="size-3" />}
          {installState === "done" && <CheckIcon weight="bold" />}
          {installState === "error" && <WarningIcon weight="bold" />}
          {installState === "idle" && <PackageIcon weight="duotone" />}
          <span>
            {installState === "installing" ? "Installing…"
              : installState === "done" ? "Installed"
              : installState === "error" ? "Failed"
              : "Install"}
          </span>
        </Button>
      )}
    </div>
  );
}
