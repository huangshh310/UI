import { cn } from "@matt-ui/utils";
import type { ComputerUseStatusTone, ComputerUseSurface } from "./computer-use.types.js";

export const CPU_CLICK_SPRING = {
  type: "spring",
  stiffness: 520,
  damping: 24,
} as const;

export const COMPUTER_USE_CSS = `[data-slot="cpu-cursor-badge"] {
  background:
    linear-gradient(#141416, #141416) padding-box,
    linear-gradient(90deg, #f06db5 0%, #b98af0 52%, #4fb0fe 100%) border-box;
  border: 1px solid transparent;
  border-top-color: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  box-shadow:
    0 5px 14px -2px rgba(185, 138, 240, 0.36),
    0 2px 6px rgba(0, 0, 0, 0.28);
}
@media (prefers-reduced-motion: no-preference) {
@keyframes matt-cpu-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-cpu-pixel {
  0%, 100% { opacity: 0.34; }
  50% { opacity: 1; }
}
@keyframes matt-cpu-spin {
  to { transform: rotate(360deg); }
}
[data-slot="cpu-shimmer"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-cpu-shimmer 2s linear infinite;
}
[data-slot="cpu-pixel-live"] {
  animation: matt-cpu-pixel 1.45s ease-in-out infinite;
}
[data-slot="cpu-spin"] {
  animation: matt-cpu-spin 0.9s linear infinite;
  transform-origin: center;
}
[data-slot="cpu-cursor"] {
  transition: left 720ms cubic-bezier(0.32, 0.72, 0.24, 1), top 720ms cubic-bezier(0.32, 0.72, 0.24, 1), opacity 220ms ease;
}
}`;

export const cpuRootClass = (className?: string) =>
  cn(
    "relative box-border w-full max-w-[600px] @container/cpu font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const cpuCardClass = (surface: ComputerUseSurface) =>
  cn(
    "grid w-full grid-cols-1 gap-3 bg-card p-3.5 text-card-foreground",
    surface === "classic"
      ? "rounded-[16px] border border-border-strong shadow-xs"
      : "rounded-[14px] border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-2px_rgba(0,0,0,0.07),0_1px_2px_rgba(0,0,0,0.04)]",
  );

export const cpuStateWrapClass = (surface: ComputerUseSurface) =>
  cn(
    "w-full bg-card",
    surface === "classic"
      ? "rounded-[16px] border border-border-strong shadow-xs"
      : "rounded-[14px] shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const cpuStatusPillClass = (tone: ComputerUseStatusTone) =>
  cn(
    "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full px-2 text-[11.5px] leading-none font-medium whitespace-nowrap",
    tone === "running" && "bg-info-soft text-info",
    tone === "you" && "bg-secondary text-secondary-foreground",
    tone === "done" && "bg-success-soft text-success",
    tone === "failed" && "bg-destructive-soft text-destructive",
  );

export const cpuActionBtnClass = (isYou: boolean) =>
  cn(
    "inline-flex h-[26px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[6px] px-2.5 text-xs leading-none font-medium whitespace-nowrap outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    isYou
      ? "border border-transparent bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)] hover:bg-primary/90"
      : "border border-border-strong bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-accent",
  );

export const CPU_CLS = {
  header: "flex h-5 items-center justify-between gap-2",
  headerLeft: "flex min-w-0 items-center gap-2",
  agentName: "m-0 truncate text-[13px] leading-5 font-medium text-foreground",
  modelTag: "inline-flex min-w-0 items-center gap-1 text-xs leading-5 text-muted-foreground",
  modelText: "truncate",
  browser:
    "overflow-hidden rounded-[6px] border border-border bg-card shadow-[0_1px_4px_rgba(0,0,0,0.05)]",
  addressBar: "flex h-[22px] items-center gap-2 border-b border-border bg-secondary/50 px-2",
  trafficLights: "flex w-[25px] shrink-0 items-center gap-1",
  trafficDot: "size-[5.5px] rounded-full bg-border-strong",
  addressPill:
    "mx-auto flex h-[15px] max-w-[72%] min-w-0 flex-1 items-center justify-center gap-1 rounded-[4px] border border-border bg-card px-2 text-[10px] leading-none text-muted-foreground",
  addressText: "truncate",
  addressSpacer: "w-[25px] shrink-0",
  viewport:
    "relative w-full overflow-hidden bg-card aspect-[2/1] @max-[420px]/cpu:aspect-[16/10] @container/vp",
  canvas: "size-full",
  cursorLayer: "pointer-events-none absolute inset-0 overflow-hidden",
  cursorWrap: "absolute top-0 left-0 will-change-[left,top,opacity]",
  cursorPointerWrap: "block origin-top-left",
  cursorBadge:
    "mt-0.5 ml-2.5 block truncate rounded-full px-2.5 py-1 text-[11px] leading-none font-medium whitespace-nowrap",
  stepBar:
    "flex min-h-[36px] items-center justify-between gap-2.5 rounded-[8px] bg-secondary/75 px-2.5 py-1.5",
  stepLeft: "flex min-w-0 flex-1 items-center gap-2",
  stepProgress: "inline-flex shrink-0 items-center gap-1.5",
  stepCount: "text-xs leading-4 font-semibold text-foreground tabular-nums",
  stepContent: "flex min-w-0 flex-1 items-center gap-1.5 text-xs leading-4",
  stepLabel: "shrink-0 truncate font-medium text-foreground",
  stepDetail: "min-w-0 truncate text-muted-foreground",
  stepPaused: "shrink-0 text-muted-foreground",
} as const;
