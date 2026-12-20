import { cn } from "@matt-ui/utils";
import type { NetworkCallStatus, ToolCallsNetworkSurface } from "./tool-calls-network.types.js";

export function toolCallsNetworkVariants({
  surface = "clean",
}: { surface?: ToolCallsNetworkSurface } = {}) {
  return cn(
    "@container/tcn relative flex w-full min-w-0 flex-col overflow-hidden text-card-foreground",
    surface === "classic"
      ? "rounded-[20px] bg-muted/55 p-1.5 pt-0 ring-1 ring-border/80"
      : "rounded-2xl border border-border/80 bg-card shadow-[var(--ui-shadow-sm)]",
  );
}

const DOT_CLASSES: Record<NetworkCallStatus, string> = {
  queued: "bg-muted-foreground/50",
  running: "bg-trail-strong",
  done: "bg-muted-foreground/45",
  failed: "bg-destructive",
};

export function networkStatusDotVariants({ status = "done" }: { status?: NetworkCallStatus } = {}) {
  return cn("inline-block size-1.5 shrink-0 rounded-full", DOT_CLASSES[status]);
}
