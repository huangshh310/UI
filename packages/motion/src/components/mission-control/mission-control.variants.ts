import { cn } from "@matt-ui/utils";
import type { MissionControlEventKind, MissionControlSurface } from "./mission-control.types.js";

export const missionRootClass = (className?: string): string =>
  cn(
    "flex w-full min-w-0 flex-col gap-4 font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const missionTrayClass = (surface: MissionControlSurface, className?: string): string =>
  cn(
    "flex min-w-0 flex-col",
    surface === "classic"
      ? "rounded-2xl bg-muted p-1 shadow-xs ring-1 ring-border/70"
      : "rounded-xl bg-foreground/[0.02] p-0.5 ring-1 ring-inset ring-border/75 dark:bg-foreground/[0.03]",
    className,
  );

export const missionPanelClass = (surface: MissionControlSurface, className?: string): string =>
  cn(
    "flex min-w-0 flex-1 flex-col bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-xl shadow-2xs ring-1 ring-border/50"
      : "rounded-[10px] ring-1 ring-border/40",
    className,
  );

export const missionFilterTrackClass = (surface: MissionControlSurface): string =>
  cn(
    "inline-flex flex-wrap items-center gap-0.5 rounded-full p-0.5 ring-1 ring-border/60",
    surface === "classic" ? "bg-muted shadow-2xs" : "bg-muted/70",
  );

export const missionFilterPillClass = (active: boolean): string =>
  cn(
    "relative inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-transparent px-2.5 text-xs font-medium outline-none transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
  );

export const MISSION_FILTER_THUMB_CLASS =
  "pointer-events-none absolute inset-0 rounded-full bg-card shadow-xs ring-1 ring-border/50";

export const MISSION_RECAP_DOT_TONE: Record<MissionControlEventKind, string> = {
  done: "bg-success",
  needs: "bg-warning",
  failed: "bg-destructive",
};

export const MISSION_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const missionInboxCardClass = (highlighted: boolean, dimmed: boolean): string =>
  cn(
    "flex flex-col rounded-lg bg-card p-2.5 text-left ring-1 transition-[opacity,box-shadow,background-color] duration-(--ui-duration-fast) motion-reduce:transition-none",
    highlighted ? "shadow-sm ring-info/70" : "ring-border/60 hover:bg-muted/30 hover:ring-border",
    dimmed && "opacity-40",
  );

export const MISSION_BTN_PRIMARY = cn(
  "inline-flex h-7 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-foreground px-2.5 text-[11px] font-medium text-background transition-colors duration-(--ui-duration-fast) hover:bg-foreground/90 motion-reduce:transition-none",
  MISSION_FOCUS_RING,
);

export const MISSION_BTN_SECONDARY = cn(
  "inline-flex h-7 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-[11px] font-medium text-foreground ring-1 ring-border/70 transition-colors duration-(--ui-duration-fast) hover:bg-muted motion-reduce:transition-none",
  MISSION_FOCUS_RING,
);
