import { cn } from "@matt-ui/utils";
import type { HandoffRequestSurface } from "./handoff-request.types.js";

/** 状态文案与头像进出使用统一的缓出曲线 */
export const HOQ_EASE = [0.22, 1, 0.36, 1] as const;

export const HOQ_CHIP_SPRING = {
  type: "spring",
  stiffness: 480,
  damping: 30,
} as const;

export const HANDOFF_REQUEST_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-hoq-spin {
  to { transform: rotate(360deg); }
}
[data-slot="hoq-spin"] {
  animation: matt-hoq-spin 0.85s linear infinite;
  transform-origin: center;
}
}`;

export const hoqRootClass = (className?: string) =>
  cn(
    "relative box-border w-[360px] max-w-full @container/hoq font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const hoqCardClass = (surface: HandoffRequestSurface) =>
  cn(
    "relative flex flex-col gap-2.5 overflow-visible rounded-2xl bg-card p-3 text-card-foreground",
    surface === "classic"
      ? "border border-border-strong shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_-2px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)]",
  );

export const hoqStateWrapClass = (surface: HandoffRequestSurface) =>
  cn(
    "w-full rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border-strong shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const hoqChipButtonClass = (dimmed: boolean, raised: boolean, overflow = false) =>
  cn(
    "inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-full border border-border p-0 outline-none transition-[transform,opacity] duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
    overflow
      ? "bg-muted text-[10px] leading-none font-medium text-muted-foreground tabular-nums"
      : "bg-card text-foreground",
    dimmed ? "opacity-40" : "opacity-100",
    raised ? "-translate-y-[3px] motion-reduce:translate-y-0" : "translate-y-0",
  );

export const hoqActionBtnClass = (isPrimary: boolean, busy: boolean) =>
  cn(
    "inline-flex h-7 min-w-[92px] shrink-0 appearance-none items-center justify-center gap-1.5 rounded-[8px] px-2.5 text-xs leading-4 font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    busy ? "cursor-wait" : "cursor-pointer",
    isPrimary
      ? "border border-transparent bg-primary text-primary-foreground hover:bg-primary/90"
      : "border border-border-strong bg-card text-foreground hover:bg-accent",
  );

export const HOQ_CLS = {
  topRow: "flex h-6 items-center justify-between gap-2",
  topicPill:
    "inline-flex h-[22px] max-w-[180px] shrink-0 items-center gap-1.5 rounded-[6px] bg-info-soft px-2 text-xs leading-4 font-medium text-info",
  topicIconWrap: "inline-flex size-3.5 shrink-0 items-center justify-center",
  avatarList: "m-0 flex shrink-0 list-none items-center -space-x-1.5 p-0",
  avatarItem: "relative flex items-center justify-center",
  avatarTooltip:
    "pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-primary px-2 py-0.5 text-[11px] leading-4 font-medium text-primary-foreground shadow-sm",
  middleRow: "flex h-[22px] items-center",
  customerName:
    "m-0 min-w-0 flex-1 truncate text-[15px] leading-[22px] font-medium tracking-[-0.01em] text-foreground",
  bottomRow: "flex h-7 items-center justify-between gap-2",
  metaGroup: "flex min-w-0 flex-1 items-center gap-2 text-xs leading-4 text-muted-foreground",
  timerTrack: "relative inline-flex shrink-0 items-center overflow-hidden",
  timerText: "inline-flex shrink-0 items-center whitespace-nowrap tabular-nums",
  channelGroup: "inline-flex min-w-0 items-center gap-1",
  channelIcon: "inline-flex size-3.5 shrink-0 items-center justify-center",
  channelText: "truncate @max-[270px]/hoq:hidden",
  ticketText: "shrink-0 text-muted-foreground tabular-nums @max-[320px]/hoq:hidden",
} as const;
