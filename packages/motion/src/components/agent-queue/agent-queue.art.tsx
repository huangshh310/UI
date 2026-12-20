import { cn } from "@matt-ui/utils";
import { Bot, Check, Sparkles, User, Wrench, X } from "lucide-react";
import type { ReactNode } from "react";
import { formatQueueCount } from "./agent-queue.model.js";
import type { AgentQueueLabels, QueueJobKind } from "./agent-queue.types.js";
import { KIND_TILE, queueStyles } from "./agent-queue.variants.js";

export function QueueBarsIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 shrink-0 text-(--q-blue)"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2" y="3" width="12" height="2" rx="1" fill="currentColor" />
      <rect x="2" y="7" width="9" height="2" rx="1" fill="currentColor" opacity="0.72" />
      <rect x="2" y="11" width="6" height="2" rx="1" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

function DefaultKindGlyph({ kind }: { kind: QueueJobKind }) {
  if (kind === "llm") return <Sparkles className="size-3" />;
  if (kind === "tool") return <Wrench className="size-3" />;
  if (kind === "human") return <User className="size-3" />;
  return <Bot className="size-3" />;
}

export function JobKindTile({ kind, icon }: { kind: QueueJobKind; icon?: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded-md [&>svg]:size-3",
        KIND_TILE[kind],
      )}
    >
      {icon ?? <DefaultKindGlyph kind={kind} />}
    </span>
  );
}

export function OutcomesColumn({
  doneCount,
  failedCount,
  labels,
  formatValue,
}: {
  doneCount: number;
  failedCount: number;
  labels: AgentQueueLabels;
  formatValue?: (value: number) => string;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 @max-[600px]:grid-cols-2">
      <div className={queueStyles.statCard}>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <span
            className="inline-flex size-4 items-center justify-center rounded bg-success/15 text-success"
            aria-hidden="true"
          >
            <Check className="size-3 stroke-[2.5]" />
          </span>
          <span>{labels.outcomeDone}</span>
        </div>
        <div className="mt-2.5 text-xl leading-none font-semibold tabular-nums text-foreground">
          {formatQueueCount(doneCount, formatValue)}
        </div>
      </div>
      <div className={queueStyles.statCard}>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <span
            className="inline-flex size-4 items-center justify-center rounded bg-destructive/15 text-destructive"
            aria-hidden="true"
          >
            <X className="size-3 stroke-[2.5]" />
          </span>
          <span>{labels.outcomeFailed}</span>
        </div>
        <div className="mt-2.5 text-xl leading-none font-semibold tabular-nums text-destructive">
          {formatQueueCount(failedCount, formatValue)}
        </div>
      </div>
    </div>
  );
}
