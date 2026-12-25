import type { ToasterPosition, ToasterSurface } from "./toaster.types.js";

export const TOASTER_FIXED_BASE =
  "fixed z-(--ui-z-toast) box-border w-[356px] max-w-[calc(100vw-2rem)] pointer-events-none font-sans antialiased";

export const TOASTER_INLINE_BASE =
  "z-(--ui-z-toast) box-border w-full max-w-[356px] pointer-events-none font-sans antialiased";

export const TOASTER_FIXED_POSITIONS: Record<ToasterPosition, string> = {
  "top-left": "top-4 left-4",
  "top-center": "top-4 left-1/2 -translate-x-1/2",
  "top-right": "top-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-4 right-4",
};

export const TOASTER_INLINE_POSITIONS: Record<ToasterPosition, string> = {
  "top-left": "relative mr-auto",
  "top-center": "relative mx-auto",
  "top-right": "relative ml-auto",
  "bottom-left": "absolute bottom-0 left-0",
  "bottom-center": "absolute bottom-0 left-1/2 -translate-x-1/2",
  "bottom-right": "absolute bottom-0 right-0",
};

export const TOASTER_LIST_CLASS = "relative m-0 w-full list-none p-0";

export const TOASTER_ITEM_CLASS = [
  "group/toast pointer-events-auto absolute inset-x-0 m-0 box-border list-none select-none outline-none",
  "focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const TOASTER_SURFACE_CLASS: Record<ToasterSurface, string> = {
  clean: [
    "relative box-border w-full rounded-xl bg-card text-card-foreground",
    "shadow-[0_0_0_1px_var(--ui-border),0_4px_14px_-2px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)]",
    "dark:shadow-[0_0_0_1px_var(--ui-border-strong),0_8px_24px_-4px_rgba(0,0,0,0.55)]",
  ].join(" "),
  classic: [
    "relative box-border w-full rounded-2xl bg-popover text-popover-foreground",
    "shadow-[0_0_0_1px_var(--ui-border-strong),0_0_0_3px_var(--ui-muted),0_0_0_4px_var(--ui-border),0_10px_28px_-6px_rgba(0,0,0,0.14)]",
    "dark:shadow-[0_0_0_1px_var(--ui-border-strong),0_0_0_3px_var(--ui-muted),0_0_0_4px_var(--ui-border),0_12px_30px_-6px_rgba(0,0,0,0.65)]",
  ].join(" "),
};

export const TOASTER_CLOSE_BTN_CLASS = [
  "absolute -top-1.5 -left-1.5 z-10 flex size-5 cursor-pointer items-center justify-center rounded-full border border-border bg-card p-0 text-muted-foreground shadow-xs",
  "opacity-0 transition-opacity duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground",
  "group-hover/toast:opacity-100 group-focus-within/toast:opacity-100 focus-visible:opacity-100",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const TOASTER_ACTION_BTN_CLASS: Record<ToasterSurface, string> = {
  clean: [
    "inline-flex h-7 shrink-0 cursor-pointer items-center justify-center self-center rounded-md border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground",
    "transition-colors duration-(--ui-duration-fast) hover:bg-accent",
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  ].join(" "),
  classic: [
    "inline-flex h-7 shrink-0 cursor-pointer items-center justify-center self-center rounded-full border border-border-strong bg-primary px-3 text-xs font-medium text-primary-foreground shadow-xs",
    "transition-opacity duration-(--ui-duration-fast) hover:opacity-90",
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  ].join(" "),
};

export const TOASTER_PROGRESS_TRACK_CLASS =
  "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]";

export const TOASTER_PROGRESS_BAR_CLASS =
  "absolute inset-x-0 bottom-0 h-px origin-left bg-foreground/20";
