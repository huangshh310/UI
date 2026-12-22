/**
 * RunTrace 静态样式变体：支持卡片与 flush 平铺模式，浅深双主题经 --ui-* Token 驱动。
 */

export const rtrRoot = [
  "group/rtr @container/rtr box-border w-full min-w-0 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card p-4 shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)]",
  "dark:shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[flush=true]:rounded-none data-[flush=true]:bg-transparent data-[flush=true]:p-0 data-[flush=true]:shadow-none",
].join(" ");

export const rtrViewTabs =
  "inline-flex shrink-0 items-center rounded-lg border border-border bg-muted/65 p-0.5 dark:border-white/10";

export const rtrViewTab = [
  "cursor-pointer rounded-[6px] px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-2xs",
].join(" ");

export const rtrScrollRegion = [
  "overflow-y-auto pr-0.5 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card",
].join(" ");

export const rtrTrackRow = [
  "grid min-w-0 items-center gap-x-3 gap-y-1.5 py-2",
  "grid-cols-[minmax(0,1fr)_auto] @min-[34rem]/rtr:grid-cols-[minmax(var(--rtr-name-w,15rem),1fr)_minmax(7.5rem,11.5rem)_3.5rem]",
].join(" ");

export const rtrApprovalCard = [
  "mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-3 shadow-[0_6px_18px_rgba(0,0,0,0.07),0_0_0_1px_var(--ui-border)]",
  "dark:border-white/12 dark:shadow-[0_8px_24px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.08)]",
].join(" ");

export const rtrDenyBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-secondary px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const rtrApproveBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-foreground px-3.5 text-xs font-medium text-background transition-opacity duration-(--ui-duration-fast)",
  "hover:opacity-90 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card",
].join(" ");
