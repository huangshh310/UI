import { cn } from "@matt-ui/utils";
import { Bot, Sparkles, User, Wrench } from "lucide-react";
import type { ReactNode } from "react";
import type { QueueJobKind } from "./agent-queue.types.js";
import { KIND_TILE } from "./agent-queue.variants.js";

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
