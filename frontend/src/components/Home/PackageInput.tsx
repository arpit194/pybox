import { useRef, useState } from "react";
import { PackageIcon, XIcon } from "@phosphor-icons/react";

type PackageInputProps = {
  packages: string[];
  onChange: (packages: string[]) => void;
  disabled?: boolean;
};

export function PackageInput({ packages, onChange, disabled }: PackageInputProps) {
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

  return (
    <div
      className="flex items-center gap-2 px-3 h-9 border-b border-border-ui bg-bg-base shrink-0 cursor-text"
      onClick={() => inputRef.current?.focus()}
    >
      <PackageIcon size={13} weight="duotone" className="text-text-faint shrink-0" />

      <div className="flex items-center gap-1.5 flex-wrap flex-1 min-w-0">
        {packages.map((pkg) => (
          <span
            key={pkg}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-mono font-medium bg-bg-action-subtle border border-border-ui text-text-accent"
          >
            {pkg}
            {!disabled && (
              <button
                onClick={(e) => { e.stopPropagation(); removePackage(pkg); }}
                className="text-text-faint hover:text-text-base transition-colors"
                aria-label={`Remove ${pkg}`}
              >
                <XIcon size={10} weight="bold" />
              </button>
            )}
          </span>
        ))}

        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => { if (draft) addPackage(draft); }}
          disabled={disabled}
          placeholder={packages.length === 0 ? "Add packages (e.g. numpy, requests)…" : ""}
          className="flex-1 min-w-24 bg-transparent text-[12px] text-text-muted placeholder:text-text-faint outline-none font-mono disabled:opacity-50"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
