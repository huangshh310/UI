import { cn } from "@matt-ui/utils";
import type { NetworkCallStatus, ToolCallsNetworkSurface } from "./tool-calls-network.types.js";

export function toolCallsNetworkVariants({
  surface = "clean",
}: { surface?: ToolCallsNetworkSurface } = {}) {
  return cn(
    "relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-[18px] bg-card/95 shadow-[var(--ui-shadow-md)] ring-1 ring-border/80"
      : "shadow-[var(--ui-shadow-sm)]",
  );
}

const DOT_CLASSES: Record<NetworkCallStatus, string> = {
  queued: "bg-muted-foreground/50",
  running: "bg-trail-strong",
  done: "bg-success",
  failed: "bg-destructive",
};

export function networkStatusDotVariants({ status = "done" }: { status?: NetworkCallStatus } = {}) {
  return cn("inline-block size-2 shrink-0 rounded-full", DOT_CLASSES[status]);
}
