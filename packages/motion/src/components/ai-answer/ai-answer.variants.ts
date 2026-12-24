import { cn } from "@matt-ui/utils";
import type { AiAnswerSurface } from "./ai-answer.types.js";

export const AI_ANSWER_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-ans-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-ans-spark {
  0%, 100% { transform: scale(0.92) rotate(0deg); opacity: 0.72; }
  50% { transform: scale(1.08) rotate(12deg); opacity: 1; }
}
@keyframes matt-ans-word-in {
  from { opacity: 0; filter: blur(3px); }
  to { opacity: 1; filter: blur(0); }
}
@keyframes matt-ans-cursor {
  0%, 100% { opacity: 0.3; transform: scale(0.86); }
  50% { opacity: 1; transform: scale(1); }
}
[data-slot="ans-shimmer"] {
  background-image: linear-gradient(
    105deg,
    var(--ui-muted-foreground) 28%,
    var(--ui-foreground) 50%,
    var(--ui-muted-foreground) 72%
  );
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-ans-shimmer 2s linear infinite;
}
[data-slot="ans-spark-active"] {
  animation: matt-ans-spark 1.8s ease-in-out infinite;
}
[data-slot="ans-word-anim"] {
  animation: matt-ans-word-in 220ms ease-out both;
}
[data-slot="ans-cursor"] {
  animation: matt-ans-cursor 1.1s ease-in-out infinite;
}
}`;

export const ansRootClass = (className?: string) =>
  cn(
    "relative box-border w-full max-w-[640px] @container/ans font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const ansCardClass = (surface: AiAnswerSurface, framed: boolean) => {
  if (!framed) return "w-full";
  return cn(
    "w-full rounded-[10px] bg-card px-5 pt-5 pb-1 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_8px_24px_-12px_rgba(0,0,0,0.12)]",
  );
};

export const ansStateWrapClass = (surface: AiAnswerSurface, framed: boolean) => {
  if (!framed) return "w-full";
  return cn(
    "w-full rounded-[10px] bg-card",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );
};

export const ansSourcesGridClass = (count: number) => {
  if (count > 3) {
    return "m-0 mb-4 grid list-none grid-cols-[repeat(3,minmax(0,1fr))_52px] gap-2 p-0 @max-[480px]/ans:grid-cols-[repeat(2,minmax(0,1fr))_52px]";
  }
  if (count === 3) {
    return "m-0 mb-4 grid list-none grid-cols-3 gap-2 p-0 @max-[480px]/ans:grid-cols-[repeat(2,minmax(0,1fr))_52px]";
  }
  if (count === 2) {
    return "m-0 mb-4 grid list-none grid-cols-2 gap-2 p-0";
  }
  return "m-0 mb-4 grid list-none grid-cols-1 gap-2 p-0";
};

export const ANS_CLS = {
  question: "m-0 mb-3.5 text-[15px] leading-[24px] font-medium tracking-[-0.01em] text-foreground",
  sourceCard:
    "flex h-[77px] w-full flex-col justify-between rounded-[8px] border border-border bg-card p-2.5 text-left text-card-foreground no-underline outline-none transition-all duration-(--ui-duration-fast) hover:border-border-strong hover:bg-secondary/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring data-[lit=true]:border-signal data-[lit=true]:bg-info-soft/45 data-[lit=true]:shadow-[0_0_0_1px_var(--ui-signal)] motion-reduce:transition-none",
  sourceIconBox:
    "inline-flex size-[14px] shrink-0 items-center justify-center rounded-[3px] bg-secondary text-muted-foreground",
  sourceSite: "min-w-0 flex-1 truncate text-[11px] leading-[14px] text-muted-foreground",
  sourceIndex: "shrink-0 text-[10px] leading-[14px] text-muted-foreground tabular-nums",
  sourceTitle: "line-clamp-2 text-[12px] leading-[16px] font-semibold text-foreground",
  overflowBtn:
    "flex h-[77px] w-[52px] cursor-pointer appearance-none flex-col items-center justify-center gap-1 rounded-[8px] border border-border bg-card p-1 text-center text-foreground outline-none transition-all duration-(--ui-duration-fast) hover:border-border-strong hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring data-[lit=true]:border-signal data-[lit=true]:bg-info-soft/45 data-[lit=true]:shadow-[0_0_0_1px_var(--ui-signal)] motion-reduce:transition-none",
  phaseRow:
    "mb-2.5 flex items-center gap-1.5 text-[12px] leading-[18px] font-medium text-muted-foreground",
  bodyWrap: "space-y-3 text-[14px] leading-[22px] text-foreground",
  paragraph: "m-0",
  list: "m-0 list-disc space-y-1.5 pl-4 marker:text-muted-foreground",
  cursor: "ml-1 inline-block size-[6px] rounded-[1.5px] bg-signal align-middle",
  citeWrap: "relative mx-0.5 inline-block align-baseline",
  citeChip:
    "inline-flex h-[18px] max-w-full cursor-pointer appearance-none items-center gap-1 rounded-[4px] border border-transparent bg-secondary px-1.5 align-baseline text-[11px] leading-[16px] font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring data-[lit=true]:border-signal/40 data-[lit=true]:bg-info-soft data-[lit=true]:text-info motion-reduce:transition-none",
  citePopover:
    "absolute top-[calc(100%+6px)] left-0 z-(--ui-z-popover) block w-[300px] max-w-[min(300px,82vw)] rounded-[10px] border border-border bg-popover p-2.5 text-left text-popover-foreground shadow-md",
  citePopItem: "block space-y-1 border-t border-border/70 pt-2 first:border-t-0 first:pt-0",
  citePopTitleLink:
    "block text-[12px] leading-[16px] font-semibold text-foreground no-underline hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  citePopTitleText: "block text-[12px] leading-[16px] font-semibold text-foreground",
  citePopSnippet: "line-clamp-3 block text-[11px] leading-[16px] text-muted-foreground",
  followUpsSection: "mt-5",
  followUpsHeading:
    "m-0 mb-1.5 text-[11px] leading-4 font-medium tracking-[0.06em] text-muted-foreground uppercase",
  followUpBtn:
    "group flex w-full cursor-pointer appearance-none items-center justify-between gap-3 border-0 border-t border-border bg-transparent py-2.5 text-left text-[13px] leading-[20px] text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  followUpArrow:
    "shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) group-hover:translate-x-[2px] group-hover:text-foreground motion-reduce:transform-none motion-reduce:transition-none",
  footerWrap: "mt-3 border-t border-border",
  footerBar: "flex h-11 items-center justify-between gap-2",
  stopBtn:
    "inline-flex h-[28px] cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border border-border bg-card px-2.5 text-[12px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  actionBtn:
    "inline-flex size-[28px] cursor-pointer appearance-none items-center justify-center rounded-[6px] border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring aria-[pressed=true]:bg-secondary aria-[pressed=true]:text-foreground motion-reduce:transition-none",
  statusOutput: "text-[12px] leading-4 text-muted-foreground tabular-nums",
  reasonTray: "flex flex-wrap items-center gap-1.5 pb-3 pt-0.5",
  reasonPill:
    "inline-flex h-[26px] cursor-pointer appearance-none items-center rounded-full border border-border bg-card px-2.5 text-[11px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:border-border-strong hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
} as const;
