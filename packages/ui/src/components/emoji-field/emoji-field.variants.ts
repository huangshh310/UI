/**
 * EmojiField 的样式常量与表情飞入弧线关键帧动画。
 */

export const EF_KEYFRAMES_CSS = `
@keyframes matt-ef-fly {
  0% {
    opacity: 1;
    transform: translate3d(var(--ef-sx), var(--ef-sy), 0) scale(1.6);
  }
  42% {
    opacity: 1;
    transform: translate3d(var(--ef-mx), var(--ef-my), 0) scale(1.24);
  }
  88% {
    opacity: 1;
    transform: translate3d(var(--ef-ex), var(--ef-ey), 0) scale(1.06);
  }
  100% {
    opacity: 0;
    transform: translate3d(var(--ef-ex), var(--ef-ey), 0) scale(0.92);
  }
}
@keyframes matt-ef-meta-in {
  from {
    opacity: 0;
    transform: translateY(3px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.matt-ef-flyer {
  animation: matt-ef-fly 410ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.matt-ef-meta {
  animation: matt-ef-meta-in 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
@media (prefers-reduced-motion: reduce) {
  .matt-ef-flyer,
  .matt-ef-meta {
    animation: none !important;
  }
}
`;

export const EF_CARD_SHELL_CLASS =
  "relative w-full min-w-0 max-w-[560px] overflow-hidden rounded-[28px] border border-solid border-border/80 bg-card font-sans text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-28px_rgba(0,0,0,0.18)] dark:border-white/10 dark:shadow-[0_32px_64px_-24px_rgba(0,0,0,0.78)]";

export const EF_SEARCH_LABEL_CLASS =
  "flex h-11 w-full items-center gap-2.5 rounded-full bg-muted/85 px-4 transition-shadow duration-(--ui-duration-fast) focus-within:ring-2 focus-within:ring-ring/40 dark:bg-muted/70";

export const EF_SEARCH_INPUT_CLASS =
  "min-w-0 flex-1 border-0 bg-transparent font-sans text-[15px] text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60";

export const EF_TAB_LIST_CLASS =
  "relative mx-4 mt-3 flex items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

export const EF_TAB_BASE_CLASS =
  "relative z-10 inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent px-3 font-sans text-[14px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const EF_TAB_ACTIVE_CLASS = "font-medium text-foreground";

export const EF_TAB_IDLE_CLASS = "text-muted-foreground hover:text-foreground";

export const EF_CANVAS_STAGE_CLASS =
  "relative mx-2 mt-1 overflow-hidden rounded-2xl outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const EF_COMPOSER_SHELL_CLASS =
  "flex h-12 items-center gap-2 rounded-full border border-solid border-border/85 bg-card pr-1.5 pl-5 shadow-xs transition-colors duration-(--ui-duration-fast) focus-within:border-ring/70 dark:border-white/12";

export const EF_COMPOSER_INPUT_CLASS =
  "min-w-0 flex-1 border-0 bg-transparent font-sans text-[15px] leading-6 text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60";

export const EF_SEND_BTN_CLASS =
  "inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground px-4 font-sans text-[14px] font-medium text-background transition-[opacity,transform] duration-(--ui-duration-instant) hover:opacity-90 active:scale-[0.97] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-30";
