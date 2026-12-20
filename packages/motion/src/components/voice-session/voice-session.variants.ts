import { cn } from "@matt-ui/utils";
import type { VoiceSessionStatus, VoiceSessionSurface } from "./voice-session.types.js";

export function voiceSessionVariants({
  surface = "clean",
}: { surface?: VoiceSessionSurface } = {}) {
  return cn(
    "relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-[18px] bg-card/95 shadow-[var(--ui-shadow-md)] ring-1 ring-border/80"
      : "shadow-[var(--ui-shadow-sm)]",
  );
}

const STATUS_TONE_CLASSES: Record<VoiceSessionStatus | "paused", string> = {
  connecting: "bg-muted text-muted-foreground",
  listening: "bg-trail/12 text-trail-strong",
  thinking: "bg-warning/15 text-warning",
  speaking: "bg-success/15 text-success",
  ended: "bg-muted text-muted-foreground",
  paused: "bg-muted text-muted-foreground",
};

export function voiceStatusBadgeVariants({
  tone = "listening",
}: { tone?: VoiceSessionStatus | "paused" } = {}) {
  return cn(
    "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
    STATUS_TONE_CLASSES[tone],
  );
}

export function voiceBudgetBadgeVariants({ over = false }: { over?: boolean } = {}) {
  return cn(
    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
    over ? "bg-destructive/12 text-destructive" : "bg-success/12 text-success",
  );
}
