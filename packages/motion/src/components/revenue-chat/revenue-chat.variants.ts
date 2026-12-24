import { cn } from "@matt-ui/utils";
import type { RevenueChatSurface, RevenueSplitTone } from "./revenue-chat.types.js";

export const rcbRootClass = (className?: string): string =>
  cn(
    "@container/rcb relative box-border flex h-full min-h-0 w-full flex-col text-[14px] leading-[22px] text-foreground antialiased",
    className,
  );

export const rcbCardClass = (surface: RevenueChatSurface, className?: string): string =>
  cn(
    "rounded-[14px] bg-card text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]",
    className,
  );

export const rcbKpiCardClass = (surface: RevenueChatSurface): string =>
  cn(
    "flex min-w-0 flex-col gap-0.5 rounded-xl bg-card px-3.5 py-3 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const rcbNextChipClass = (surface: RevenueChatSurface): string =>
  cn(
    "inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[9px] bg-card px-3 py-1 text-[13px] leading-5 text-foreground/85 transition-colors",
    "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic"
      ? "border border-border"
      : "border-0 shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const rcbActionBtnClass = (active = false): string =>
  cn(
    "inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] border-0 transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
    active
      ? "bg-info-soft text-info"
      : "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
  );

const TONE_SHADES: Record<RevenueSplitTone, readonly [string, string, string]> = {
  blue: ["bg-palette-blue", "bg-palette-blue/55", "bg-palette-blue/28"],
  purple: ["bg-palette-purple", "bg-palette-purple/52", "bg-palette-purple/26"],
  teal: ["bg-palette-teal", "bg-palette-teal/55", "bg-palette-teal/28"],
  amber: ["bg-palette-amber", "bg-palette-amber/55", "bg-palette-amber/28"],
};

export const rcbSplitSegmentClass = (tone: RevenueSplitTone, partIdx: number): string => {
  const shades = TONE_SHADES[tone];
  return shades[Math.min(shades.length - 1, Math.max(0, partIdx))] ?? shades[0];
};
