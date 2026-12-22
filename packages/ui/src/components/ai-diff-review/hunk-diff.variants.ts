/**
 * HunkDiffReview 静态样式变体：全部类名静态字面量，浅深双主题经 --ui-* Token 驱动。
 */

export const hdRoot = [
  "group/hdiff @container/hdiff box-border flex w-full min-w-0 max-w-[45rem] flex-col overflow-hidden rounded-[14px] bg-card font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_4px_16px_rgba(0,0,0,0.45)]",
  "focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const hdHeader =
  "flex min-h-[56px] flex-wrap items-center justify-between gap-2.5 border-b border-border px-3.5 py-2.5 dark:border-white/10";

export const hdViewGroup =
  "hidden @min-[35rem]/hdiff:inline-flex shrink-0 items-center rounded-lg border border-border bg-muted/65 p-0.5 dark:border-white/10";

export const hdViewBtn = [
  "cursor-pointer rounded-[6px] px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-2xs",
].join(" ");

export const hdBodyScroll = [
  "flex flex-col gap-3 overflow-y-auto px-3.5 py-3 [scrollbar-width:thin]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
].join(" ");

export const hdHunkCard = [
  "overflow-hidden rounded-[12px] border border-border bg-card transition-colors duration-(--ui-duration-fast) dark:border-white/10",
  "data-[focused=true]:border-trail data-[focused=true]:ring-1 data-[focused=true]:ring-trail/45",
].join(" ");

export const hdHunkHeader =
  "flex min-h-[34px] flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-muted/35 px-3 py-1.5 dark:border-white/8 dark:bg-white/[0.025]";

export const hdHunkGhostBtn = [
  "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-transparent px-2 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const hdHunkAcceptBtn = [
  "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2 text-xs font-medium text-foreground shadow-2xs transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:border-white/14",
  "data-[primary=true]:border-transparent data-[primary=true]:bg-foreground data-[primary=true]:text-background data-[primary=true]:hover:opacity-90",
].join(" ");

export const hdKbd =
  "hidden @min-[28rem]/hdiff:inline-flex h-4 min-w-4 items-center justify-center rounded-[3px] border border-current/20 px-1 font-mono text-[10px] leading-none opacity-75";

export const hdBadgeAccepted =
  "inline-flex h-5 items-center rounded-full border border-success/30 bg-success/12 px-2 text-[11px] font-medium text-success";

export const hdBadgeRejected =
  "inline-flex h-5 items-center rounded-full border border-destructive/30 bg-destructive/12 px-2 text-[11px] font-medium text-destructive";

export const hdFooter =
  "flex min-h-[56px] flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-3.5 py-2.5 dark:border-white/10";

export const hdFooterGhostBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-transparent px-3 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-45",
].join(" ");

export const hdFooterPrimaryBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-foreground px-3.5 text-xs font-medium text-background transition-opacity duration-(--ui-duration-fast)",
  "hover:opacity-90 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card",
  "disabled:cursor-not-allowed disabled:opacity-45",
].join(" ");
