import { cn } from "@matt-ui/utils";
import type {
  PlatformSidebarSurface,
  PlatformSpaceGradient,
  PlatformSpaceStatus,
} from "./platform-sidebar.types.js";

export const platformRootClass = (
  collapsed: boolean,
  surface: PlatformSidebarSurface,
  className?: string,
): string =>
  cn(
    "relative flex h-full shrink-0 flex-col gap-3.5 overflow-hidden rounded-xl bg-sidebar p-3 text-[13px] leading-5 text-foreground antialiased",
    "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    collapsed ? "w-14" : "w-[272px]",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
    className,
  );

export const platformToolBtnClass = (size: "sm" | "md" | "lg"): string =>
  cn(
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-150",
    "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    size === "sm" && "size-6",
    size === "md" && "size-7",
    size === "lg" && "size-8",
  );

export const platformRowBtnClass = (active: boolean, collapsed: boolean, tall = false): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-md border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed
      ? "mx-auto size-8 justify-center p-0"
      : tall
        ? "h-[34px] w-full gap-2.5 px-1.5 text-left"
        : "h-8 w-full gap-2.5 pr-1.5 pl-2 text-left",
    active
      ? "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const platformBadgeClass = (): string =>
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-info-soft px-1.5 text-xs leading-none font-medium text-info tabular-nums";

export const platformSpaceSquareClass = (gradient: PlatformSpaceGradient): string => {
  const base =
    "relative inline-flex size-[22px] shrink-0 items-center justify-center rounded-[7px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_0_0_0.5px_rgba(0,0,0,0.08)]";
  if (gradient === "apricot") return `${base} bg-linear-to-b from-palette-amber to-palette-orange`;
  if (gradient === "ocean") return `${base} bg-linear-to-b from-palette-cyan to-palette-blue`;
  if (gradient === "iris") return `${base} bg-linear-to-b from-palette-purple to-palette-blue`;
  if (gradient === "lagoon") return `${base} bg-linear-to-b from-palette-teal to-palette-green`;
  return `${base} bg-linear-to-b from-palette-red to-palette-pink`;
};

export const platformSpacePipClass = (status: PlatformSpaceStatus): string => {
  const base =
    "absolute -top-0.5 -right-0.5 block size-[7px] rounded-full ring-[1.5px] ring-sidebar";
  if (status === "live") return `${base} bg-success`;
  if (status === "failed") return `${base} bg-destructive`;
  return `${base} bg-muted-foreground`;
};

export const platformGpuCardClass = (
  surface: PlatformSidebarSurface,
  collapsed: boolean,
  clickable: boolean,
): string => {
  if (collapsed) {
    return cn(
      "mx-auto inline-flex size-8 items-center justify-center rounded-lg border-0 bg-transparent transition-colors duration-150",
      clickable && "cursor-pointer hover:bg-accent",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    );
  }
  return cn(
    "flex h-10 w-full items-center gap-2.5 rounded-[10px] border-0 bg-card pr-3 pl-2.5 text-left text-[13px] transition-shadow duration-150",
    clickable && "cursor-pointer hover:shadow-sm",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
  );
};
