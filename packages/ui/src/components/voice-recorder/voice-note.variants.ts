/**
 * VoiceNote 的静态样式变体定义（仅使用 --ui-* 语义 Token）。
 */

export const vnCard =
  "w-full max-w-[384px] rounded-[22px] border border-border/80 bg-card p-3 text-foreground shadow-sm";

export const vnTopRow = "flex items-center gap-3";

export const vnPlayBtn =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-(--ui-duration-fast) hover:bg-foreground/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const vnSlider =
  "relative grid h-9 min-w-0 flex-1 cursor-pointer touch-pan-y content-center justify-between rounded-[6px] select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const vnTimestamp =
  "flex shrink-0 items-center justify-end whitespace-nowrap font-mono text-xs leading-[1.2em] tabular-nums";

export const vnSubRow = "mt-2 flex items-center gap-1.5 pl-[52px]";

export const vnSpeedBtn =
  "inline-flex h-6 items-center justify-center rounded-full bg-muted px-2 text-xs font-medium text-foreground transition-colors hover:bg-muted/80 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const vnTranscriptBtn =
  "inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const vnTranscriptWrap =
  "grid transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none";

export const vnTranscriptBody =
  "pt-2.5 pr-3 pb-1.5 pl-[52px] text-[14px] leading-[22px] tracking-[-0.005em]";
