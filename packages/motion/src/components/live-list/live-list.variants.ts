export const LIVE_LIST_DONE_GROUP_ID = "__done";

export const LIVE_LIST_DEFAULTS = {
  height: 340,
  settleMs: 700,
  freshMs: 2200,
  idleHoldMs: 4000,
  rowHeight: 36,
  maxVisibleAvatars: 4,
  maxPillAvatars: 3,
} as const;

export const LIVE_LIST_EASE = [0.3, 0, 0.2, 1] as const;

export const LIVE_LIST_GROW_TRANSITION = {
  duration: 0.26,
  ease: LIVE_LIST_EASE,
} as const;

export const LIVE_LIST_CHECK_TRANSITION = {
  duration: 0.22,
  ease: LIVE_LIST_EASE,
} as const;

export const LIVE_LIST_STRIKE_TRANSITION = {
  duration: 0.28,
  ease: LIVE_LIST_EASE,
} as const;

export const LIVE_LIST_DIGIT_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 34,
  mass: 0.8,
};

export const LIVE_LIST_PIE_SPRING = {
  type: "spring" as const,
  stiffness: 200,
  damping: 30,
};

export const LIVE_LIST_TRAY_CLASS =
  "flex w-full max-w-[400px] flex-col rounded-[22px] bg-muted p-1.5 font-sans text-foreground ring-1 ring-border";

export const LIVE_LIST_SURFACE_CLASS =
  "relative flex flex-col overflow-hidden rounded-[16px] bg-card text-card-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)]";

export const LIVE_LIST_SCROLL_CLASS =
  "overflow-y-auto overscroll-contain px-1.5 py-1 outline-none [mask-image:linear-gradient(to_bottom,transparent,#000_8px,#000_calc(100%-14px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const LIVE_LIST_GROUP_BTN_CLASS =
  "group flex h-8 w-full cursor-pointer items-center gap-2 rounded-[8px] border-0 bg-transparent px-2.5 text-left font-sans transition-colors hover:bg-muted/60 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const LIVE_LIST_ROW_CLASS =
  "relative flex h-9 items-center gap-2.5 rounded-[9px] px-2.5 transition-colors hover:bg-muted/50";

export const LIVE_LIST_NEW_PILL_CLASS =
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-foreground pl-1 pr-2.5 font-sans text-[12px] font-medium text-card shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card";

export const LIVE_LIST_POPOVER_CLASS =
  "absolute bottom-[calc(100%-6px)] left-4 z-(--ui-z-popover) flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-1 rounded-[10px] border border-solid border-border bg-popover p-1 text-popover-foreground shadow-[0_8px_24px_-8px_rgba(0,0,0,0.25)] sm:left-10";

export const LIVE_LIST_ADD_BTN_CLASS =
  "shrink-0 cursor-pointer rounded-[7px] border-0 bg-foreground px-2 py-1 font-sans text-[11.5px] font-medium text-card transition-opacity hover:opacity-90 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45";
