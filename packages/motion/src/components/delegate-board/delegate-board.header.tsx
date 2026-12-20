import type { DataStatus } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import type { DelegateBoardLabels } from "./delegate-board.types.js";
import { boardAction } from "./delegate-board.variants.js";

function AutoSwitch({
  automatic,
  disabled,
  label,
  toggle,
}: {
  automatic: boolean;
  disabled: boolean;
  label: string;
  toggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={automatic}
      disabled={disabled}
      className={cn(boardAction, "ml-auto disabled:cursor-not-allowed disabled:opacity-50")}
      onClick={toggle}
    >
      {label}
      <span
        aria-hidden
        className={cn(
          "flex h-4 w-7 items-center rounded-full p-0.5",
          automatic ? "bg-info" : "bg-input",
        )}
      >
        <span
          className={cn(
            "size-3 rounded-full bg-card shadow-sm transition-transform motion-reduce:transition-none",
            automatic && "translate-x-3",
          )}
        />
      </span>
    </button>
  );
}

export function BoardHeader({
  title,
  automatic,
  interactive,
  dataStatus,
  labels,
  toggle,
}: {
  title: ReactNode;
  automatic: boolean;
  interactive: boolean;
  dataStatus: DataStatus;
  labels: DelegateBoardLabels;
  toggle: () => void;
}) {
  const hint = !interactive ? labels.readonlyHint : automatic ? labels.autoHint : labels.manualHint;
  return (
    <div
      data-slot="delegate-board-header"
      className="flex items-center gap-2 border-0 border-b border-solid border-border px-4 py-3"
    >
      <Sparkles aria-hidden size={14} className="shrink-0 text-info" />
      <span className="truncate text-sm font-medium">{title}</span>
      <span className="hidden truncate text-muted-foreground @min-[560px]/delegate:block">
        {hint}
      </span>
      {interactive && (
        <AutoSwitch
          automatic={automatic}
          disabled={dataStatus !== "success"}
          label={labels.autoToggle}
          toggle={toggle}
        />
      )}
    </div>
  );
}
