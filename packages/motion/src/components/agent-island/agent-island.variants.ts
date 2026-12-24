import { cn } from "@matt-ui/utils";
import type { AgentIslandSurface } from "./agent-island.types.js";

/** 超调弹簧用于灵动岛在胶囊与展开面板之间的弹性形变 */
export const ISL_MORPH_SPRING = {
  type: "spring",
  stiffness: 360,
  damping: 25,
  mass: 0.9,
} as const;

export const ISL_GLYPH_SPRING = {
  type: "spring",
  stiffness: 460,
  damping: 28,
} as const;

export const ISL_STEP_EASE = [0.22, 1, 0.36, 1] as const;

export const AGENT_ISLAND_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-isl-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-isl-pixel {
  0%, 100% { opacity: 0.32; }
  50% { opacity: 1; }
}
@keyframes matt-isl-spin {
  to { transform: rotate(360deg); }
}
[data-slot="isl-shimmer"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-isl-shimmer 2s linear infinite;
}
[data-slot="isl-pixel-live"] {
  animation: matt-isl-pixel 1.45s ease-in-out infinite;
}
[data-slot="isl-spin"] {
  animation: matt-isl-spin 0.9s linear infinite;
  transform-origin: center;
}
}`;

export const islRootClass = (className?: string) =>
  cn(
    "relative box-border inline-flex max-w-full flex-col items-center font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const islPillClass = (surface: AgentIslandSurface) =>
  cn(
    "relative inline-flex h-[36px] max-w-[360px] cursor-pointer appearance-none items-center gap-2 overflow-hidden rounded-[18px] px-2.5 text-left font-sans text-foreground outline-none transition-shadow duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border bg-card shadow-xs hover:border-border-strong hover:bg-secondary/40"
      : "border-0 bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_4px_16px_-6px_rgba(0,0,0,0.16)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_6px_20px_-6px_rgba(0,0,0,0.2)]",
  );

export const islPanelClass = (surface: AgentIslandSurface) =>
  cn(
    "relative w-[340px] max-w-full overflow-hidden rounded-[26px] bg-card px-4 pt-3.5 pb-4 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_18px_40px_-16px_rgba(0,0,0,0.2)]",
  );

export const islStateWrapClass = (surface: AgentIslandSurface) =>
  cn(
    "w-[340px] max-w-full rounded-[26px] bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const ISL_CLS = {
  panelHeader:
    "flex w-full cursor-pointer appearance-none items-center gap-2 rounded-xl border-0 bg-transparent p-0 text-left font-sans text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring",
  stepList: "m-0 mt-2.5 list-none p-0",
  stepRow: "flex h-7 items-center gap-2",
  actionBar: "mt-3 flex items-center gap-2",
  pauseBtn:
    "inline-flex h-8 min-w-0 flex-1 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-full border-0 bg-secondary px-3 text-xs leading-4 font-medium text-secondary-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  stopBtn:
    "inline-flex h-8 min-w-0 flex-1 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-full border-0 bg-destructive-soft px-3 text-xs leading-4 font-medium text-destructive outline-none transition-colors duration-(--ui-duration-fast) hover:bg-destructive/15 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
} as const;
