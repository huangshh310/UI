import { cn } from "@matt-ui/utils";
import type { SupportPresence, SupportSidebarSurface } from "./support-sidebar.types.js";

export const spsRootClass = (
  collapsed: boolean,
  surface: SupportSidebarSurface,
  className?: string,
): string =>
  cn(
    "relative flex h-full shrink-0 flex-col gap-3.5 overflow-hidden rounded-[14px] bg-card p-3 text-[13px] leading-5 text-foreground antialiased",
    "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    collapsed ? "w-14" : "w-[272px]",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)]",
    className,
  );

export const spsIconBtnClass = (elevated = false): string =>
  cn(
    "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center border-0 text-muted-foreground transition-colors duration-150",
    "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    elevated
      ? "rounded-lg bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] hover:bg-card"
      : "rounded-md bg-transparent",
  );

export const spsRowBtnClass = (
  active: boolean,
  collapsed: boolean,
  paddedTile = false,
  useMotionBg = false,
): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-lg border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed
      ? "mx-auto size-8 justify-center p-0"
      : paddedTile
        ? "h-8 w-full gap-2.5 pr-1.5 pl-1.5 text-left"
        : "h-8 w-full gap-2.5 pr-1.5 pl-2 text-left",
    active
      ? useMotionBg
        ? "bg-transparent font-medium text-foreground"
        : "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const spsPresenceDotClass = (presence: SupportPresence): string => {
  const base = "absolute -right-0.5 -bottom-0.5 block size-2 rounded-full ring-[1.5px] ring-card";
  if (presence === "online") return `${base} bg-success`;
  if (presence === "away") return `${base} bg-warning`;
  return `${base} border-[1.5px] border-muted-foreground/45 bg-card`;
};

export const spsSlaCardClass = (clickable: boolean): string =>
  cn(
    "flex w-full flex-col gap-2 rounded-[10px] border-0 bg-secondary/65 px-3 pt-2.5 pb-3 text-left shadow-[inset_0_0_0_0.5px_var(--ui-border)] transition-colors",
    clickable && "cursor-pointer hover:bg-secondary",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  );

export const spsUserCardClass = (collapsed: boolean): string =>
  collapsed
    ? "mx-auto flex items-center justify-center"
    : "flex items-center gap-2.5 rounded-[10px] bg-card p-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]";
