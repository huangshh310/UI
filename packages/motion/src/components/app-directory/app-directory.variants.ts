import { cn } from "@matt-ui/utils";
import type { AppDirectorySurface, AppDirectoryTileTone } from "./app-directory.types.js";

export const directoryRootClass = (surface: AppDirectorySurface, className?: string): string =>
  cn(
    "@container/adc box-border w-full min-w-0 font-sans text-[13px] leading-5 text-foreground antialiased",
    surface === "classic" && "rounded-[22px] bg-muted/75 p-1.5 ring-1 ring-border/75",
    className,
  );

export const directoryCardShellClass = (surface: AppDirectorySurface): string =>
  surface === "classic"
    ? "rounded-2xl border border-border bg-card px-5 py-6 shadow-xs @min-[560px]/adc:px-9 @min-[560px]/adc:py-8"
    : "py-2 pb-4";

export const directoryLayoutClass = (surface: AppDirectorySurface): string =>
  surface === "classic"
    ? "mt-6 grid grid-cols-1 gap-4 @min-[820px]/adc:grid-cols-[200px_minmax(0,1fr)] @min-[820px]/adc:gap-8"
    : "mt-6 grid grid-cols-1 gap-4 @min-[820px]/adc:grid-cols-[184px_minmax(0,1fr)] @min-[820px]/adc:gap-7";

export const directoryTitleClass = (surface: AppDirectorySurface): string =>
  surface === "classic"
    ? "m-0 text-[26px] leading-8 font-semibold tracking-tight text-foreground"
    : "m-0 text-2xl leading-8 font-medium tracking-tight text-foreground";

export const directorySearchBoxClass = (surface: AppDirectorySurface): string =>
  cn(
    "flex flex-1 items-center gap-2 transition-[background-color,box-shadow] duration-150",
    surface === "classic"
      ? "h-9 rounded-[10px] border border-border bg-card px-3 focus-within:border-border-strong focus-within:shadow-xs"
      : "h-8 rounded-lg bg-secondary/75 px-2.5 focus-within:bg-card focus-within:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.06)]",
  );

export const directoryFilterBtnClass = (surface: AppDirectorySurface, active: boolean): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-0 text-[13px] leading-5 font-medium transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic" ? "h-9 rounded-[10px] px-3.5" : "h-8 rounded-lg px-3",
    active
      ? "bg-info-soft text-info"
      : surface === "classic"
        ? "border border-border bg-card text-foreground shadow-2xs hover:bg-accent/60"
        : "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:bg-accent/60",
  );

export const directoryNavItemClass = (surface: AppDirectorySurface, active: boolean): string =>
  cn(
    "flex shrink-0 cursor-pointer items-center gap-2 rounded-md border-0 text-left text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    "@min-[820px]/adc:w-full",
    surface === "classic" ? "h-8 px-2.5" : "h-7 px-2",
    active
      ? "bg-secondary font-medium text-foreground"
      : "bg-transparent font-normal text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
  );

export const directoryAppCardClass = (surface: AppDirectorySurface, dashed = false): string =>
  cn(
    "flex flex-col transition-shadow duration-150",
    surface === "classic" ? "rounded-2xl p-4" : "rounded-xl p-4",
    dashed
      ? surface === "classic"
        ? "border border-dashed border-border bg-secondary/25"
        : "bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_4px_10px_-2px_rgba(0,0,0,0.08)]"
      : surface === "classic"
        ? "border border-border bg-card shadow-2xs hover:border-border-strong hover:shadow-sm"
        : "bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_4px_10px_-2px_rgba(0,0,0,0.08)]",
  );

const TILE_TONE_CLASSES: Record<AppDirectoryTileTone, string> = {
  surface:
    "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]",
  ink: "bg-primary text-primary-foreground shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.12)]",
  indigo: "bg-palette-purple text-white shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
  purple: "bg-context-file text-white shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
  orange: "bg-palette-orange text-white shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
  blue: "bg-signal text-signal-foreground shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
  sky: "bg-palette-blue text-white shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
  amber: "bg-palette-amber text-foreground shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.08)]",
};

export const appTileClass = (
  tone: AppDirectoryTileTone,
  surface: AppDirectorySurface,
  mini = false,
): string =>
  cn(
    "inline-flex shrink-0 items-center justify-center",
    mini
      ? surface === "classic"
        ? "size-8 rounded-[9px] ring-2 ring-card"
        : "size-6 rounded-md ring-2 ring-card"
      : surface === "classic"
        ? "size-10 rounded-[11px]"
        : "size-8 rounded-lg",
    TILE_TONE_CLASSES[tone],
  );

export const connectButtonClass = (
  state: "off" | "busy" | "on",
  surface: AppDirectorySurface,
): string =>
  cn(
    "group/conn inline-flex items-center justify-center gap-1.5 border-0 text-[13px] leading-5 font-medium transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic" ? "h-[30px] rounded-[9px] px-3" : "h-7 rounded-md px-2.5",
    state === "off" &&
      "cursor-pointer bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] hover:bg-accent/65",
    state === "busy" &&
      "cursor-progress bg-secondary/80 text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
    state === "on" &&
      "cursor-pointer bg-success-soft text-success hover:bg-destructive-soft hover:text-destructive focus-visible:bg-destructive-soft focus-visible:text-destructive",
  );
