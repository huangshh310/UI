/**
 * AskFilter 的样式常量与内置关键帧动画：遵循 --ui-* Token 与 prefers-reduced-motion。
 */

export const AF_KEYFRAMES_CSS = `
@keyframes matt-af-thread-draw {
  from { stroke-dasharray: 0 1; }
  to { stroke-dasharray: 1 1; }
}
@keyframes matt-af-dot-pop {
  from { opacity: 0; transform: scale(0); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes matt-af-chip-in {
  from { transform: translateY(-5px) scale(0.96); }
  to { transform: translateY(0) scale(1); }
}
@keyframes matt-af-bar-in {
  from { transform: translateY(-5px) scale(0.985); }
  to { transform: translateY(0) scale(1); }
}
@keyframes matt-af-popover-in {
  from { opacity: 0; transform: translateY(-4px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes matt-af-skel-pulse {
  0%, 100% { opacity: 0.48; }
  50% { opacity: 0.92; }
}
.matt-af-thread {
  stroke-dasharray: 1 1;
  animation: matt-af-thread-draw 480ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.matt-af-dot {
  transform-box: fill-box;
  transform-origin: center;
  animation: matt-af-dot-pop 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.matt-af-chip {
  animation: matt-af-chip-in 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.matt-af-bar {
  animation: matt-af-bar-in 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.matt-af-popover {
  transform-origin: left top;
  animation: matt-af-popover-in 180ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
.matt-af-skel {
  animation: matt-af-skel-pulse 1.2s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .matt-af-thread,
  .matt-af-dot,
  .matt-af-chip,
  .matt-af-bar,
  .matt-af-popover,
  .matt-af-skel {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
    stroke-dasharray: 1 1 !important;
  }
}
`;

export const AF_CARD_SHELL_CLASS =
  "relative w-full min-w-0 overflow-x-clip rounded-[var(--ui-radius-3xl)] border border-solid border-border/80 bg-card p-5 font-sans text-foreground shadow-[0_18px_46px_-22px_rgba(0,0,0,0.16)] sm:p-6 dark:border-white/12 dark:shadow-[0_32px_68px_-28px_rgba(0,0,0,0.62)]";

export const AF_META_BAR_CLASS =
  "flex min-h-4 flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[10.5px] tracking-[0.06em] uppercase";

export const AF_INPUT_PILL_CLASS =
  "relative mt-3 flex h-12 w-full items-center rounded-full border border-solid border-border/85 bg-background pr-2 pl-5 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_12px_28px_-14px_rgba(0,0,0,0.2)] transition-[border-color,box-shadow] duration-(--ui-duration-normal) focus-within:border-ring/70 dark:border-white/15 dark:shadow-[0_14px_30px_-14px_rgba(0,0,0,0.85)]";

export const AF_INPUT_TEXT_CLASS =
  "w-full min-w-0 border-0 bg-transparent font-sans text-[15px] leading-normal tracking-[-0.01em] outline-none sm:text-base placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60";

export const AF_SUBMIT_BTN_CLASS =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground text-background transition-[opacity,transform] duration-(--ui-duration-fast) hover:opacity-90 active:scale-95 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-25";

export const AF_SUGGESTION_BTN_CLASS =
  "inline-flex min-h-7 cursor-pointer items-center rounded-lg border border-solid border-transparent bg-muted px-2.5 py-1 text-left font-sans text-[13px] text-foreground transition-[opacity,background-color,border-color,transform] duration-(--ui-duration-fast) hover:border-border/80 hover:bg-accent active:scale-[0.98] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

export const AF_CHIP_BASE_CLASS =
  "matt-af-chip inline-flex min-h-7 items-center gap-1.5 rounded-lg border border-solid px-2 py-1 font-sans text-[13px] leading-tight transition-[background-color,border-color,color,box-shadow,transform] duration-(--ui-duration-fast) active:scale-[0.97] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const AF_CHIP_UNSURE_CLASS =
  "cursor-pointer border-dashed border-warning bg-warning/10 text-warning hover:bg-warning/15";

export const AF_CHIP_ACTIVE_CLASS =
  "cursor-pointer border-trail/45 bg-trail/12 text-trail-strong shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--trail)_35%,transparent)]";

export const AF_CHIP_RESOLVED_CLASS =
  "cursor-pointer border-border/80 bg-muted/75 text-foreground hover:bg-accent";

export const AF_CHIP_STATIC_CLASS = "border-border/75 bg-muted/65 text-foreground";

export const AF_DISAMBIGUATION_BAR_CLASS =
  "matt-af-bar flex flex-wrap items-center gap-2 rounded-[13px] border border-solid border-border/85 bg-card px-3 py-1.5 shadow-[0_8px_24px_-14px_rgba(0,0,0,0.18)] dark:border-white/15";

export const AF_DISAMBIGUATION_OPTION_CLASS =
  "matt-af-chip inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-solid border-border/70 bg-muted/75 pr-3 pl-1.5 font-sans text-[13px] text-foreground transition-[background-color,border-color,transform] duration-(--ui-duration-instant) hover:border-ring/60 hover:bg-accent active:scale-[0.97] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";

export const AF_POPOVER_SHELL_CLASS =
  "matt-af-popover fixed z-[var(--ui-z-popover)] min-w-[236px] max-w-[calc(100vw-24px)] rounded-[13px] border border-solid border-border/85 bg-popover p-1.5 text-popover-foreground shadow-[0_24px_50px_-16px_rgba(0,0,0,0.32)] backdrop-blur-xl dark:border-white/15 dark:shadow-[0_24px_48px_-16px_rgba(0,0,0,0.82)]";

export const AF_POPOVER_OPTION_CLASS =
  "flex h-8 w-full cursor-pointer items-center justify-between gap-4 rounded-lg border-0 bg-transparent px-2.5 text-left font-sans text-[13px] text-popover-foreground transition-colors duration-(--ui-duration-instant) hover:bg-accent outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const AF_CLEAR_BTN_CLASS =
  "shrink-0 cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 font-sans text-[13px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-instant) hover:bg-accent hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
