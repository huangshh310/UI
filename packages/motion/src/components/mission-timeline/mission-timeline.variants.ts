import { cn } from "@matt-ui/utils";
import type { MissionTimelineEvent, MissionTimelineSurface } from "./mission-timeline.types.js";

export const mtRootClass = (className?: string): string =>
  cn(
    "@container/mtc box-border flex w-full min-w-0 flex-col gap-4 font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const mtCardClass = (surface: MissionTimelineSurface, className?: string): string =>
  cn(
    "min-w-0 bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-2xl border border-border shadow-xs"
      : "rounded-xl shadow-2xs ring-1 ring-border",
    className,
  );

export const mtFilterGroupClass = (surface: MissionTimelineSurface): string =>
  cn(
    "inline-flex flex-wrap items-center gap-0.5 p-0.5 ring-1 ring-border/75",
    surface === "classic" ? "rounded-xl bg-muted" : "rounded-lg bg-muted/75",
  );

export const mtFilterPillClass = (active: boolean): string =>
  cn(
    "relative m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-2.5 text-xs leading-4 font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
  );

export const mtFilterThumbClass = (surface: MissionTimelineSurface): string =>
  cn(
    "pointer-events-none absolute inset-0 bg-card shadow-xs ring-1 ring-border/70",
    surface === "classic" ? "rounded-[10px]" : "rounded-md",
  );

export const mtMainGridClass =
  "grid w-full min-w-0 grid-cols-1 @[820px]/mtc:grid-cols-[minmax(0,1fr)_304px] gap-4 items-stretch";

export const mtLanesClass = (surface: MissionTimelineSurface): string =>
  cn(
    "mx-0 h-full max-w-none",
    surface === "classic"
      ? "rounded-2xl border border-border shadow-xs ring-0"
      : "rounded-xl shadow-2xs",
  );

export const mtRecapDotClass = (
  kind: MissionTimelineEvent["kind"],
  active: boolean,
  dimmed: boolean,
): string => {
  const tone =
    kind === "failed" ? "bg-destructive" : kind === "needs" ? "bg-warning" : "bg-success";
  return cn(
    "block size-2.5 rounded-full ring-2 ring-card transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
    tone,
    active && "scale-125",
    dimmed && "opacity-40",
  );
};

export const mtInboxCardClass = (
  kind: "waiting" | "failed",
  expanded: boolean,
  highlighted: boolean,
  dimmed: boolean,
): string =>
  cn(
    "rounded-lg border border-solid transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
    expanded ? "bg-muted/40" : "bg-card hover:bg-muted/25",
    highlighted
      ? kind === "failed"
        ? "border-destructive ring-1 ring-destructive/40"
        : "border-warning ring-1 ring-warning/40"
      : "border-border/80",
    dimmed && "opacity-40",
  );

export const mtActionBtnClass = (variant: "primary" | "secondary" | "danger"): string => {
  const base =
    "m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-2.5 text-xs font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  if (variant === "primary") return `${base} bg-foreground text-background hover:bg-foreground/90`;
  if (variant === "danger") {
    return `${base} bg-destructive-soft text-destructive hover:bg-destructive/15`;
  }
  return `${base} bg-card text-card-foreground shadow-2xs ring-1 ring-border hover:bg-muted`;
};
