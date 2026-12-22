import { cn } from "@matt-ui/utils";
import type { AwayItemKind } from "./away-summary.types.js";

export const awayFoldClass = (open: boolean) =>
  cn(
    "grid grid-cols-[minmax(0,1fr)] transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
    open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
  );

export const awayCardClass = () =>
  "grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border";

export const awayActionButtonClass = (kind: AwayItemKind, working: boolean) =>
  cn(
    "relative inline-grid h-[26px] min-w-[60px] max-w-[max(68px,42cqi)] shrink-0 cursor-pointer place-items-center rounded-md px-2.5 text-xs font-medium leading-4 whitespace-nowrap",
    "transition-[color,background-color,box-shadow,transform] duration-(--ui-duration-fast) [@media(hover:none)]:h-9",
    "focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
    kind === "needs-you"
      ? "bg-card text-foreground shadow-xs ring-1 ring-border hover:bg-muted/45"
      : "bg-transparent text-muted-foreground hover:bg-muted/75 hover:text-foreground",
    working ? "cursor-default" : "active:scale-[0.97]",
  );

export const awayDotClass = (kind: AwayItemKind) => {
  if (kind === "needs-you") return "bg-warning";
  if (kind === "failed") return "bg-destructive";
  return "bg-info";
};

export const awayFocusRing =
  "focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card";

export const awayMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-away-breathe {
    0% { transform: scale(1); opacity: 0.42; }
    70%, 100% { transform: scale(1.95); opacity: 0; }
  }
  @keyframes matt-away-pop {
    0% { transform: scale(0.72); }
    60% { transform: scale(1.1); }
    100% { transform: scale(1); }
  }
  @keyframes matt-away-tick {
    from { stroke-dashoffset: 1; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes matt-away-fade {
    from { opacity: 0; translate: 0 2px; }
    to { opacity: 1; translate: 0 0; }
  }
  @keyframes matt-away-count {
    from { opacity: 0.35; translate: 0 -2px; }
    to { opacity: 1; translate: 0 0; }
  }
  [data-slot="away-halo"] {
    transform-box: fill-box;
    transform-origin: center;
    animation: matt-away-breathe 2.4s ease-out infinite;
  }
  [data-slot="away-mark"][data-pop="true"] {
    animation: matt-away-pop var(--ui-duration-normal) var(--ui-ease-out, ease-out) both;
  }
  [data-slot="away-mark"][data-pop="true"] [data-slot="away-tick"] {
    stroke-dasharray: 1;
    animation: matt-away-tick var(--ui-duration-normal) ease-out 100ms both;
  }
  [data-slot="away-detail"][data-pop="true"] {
    animation: matt-away-fade var(--ui-duration-normal) var(--ui-ease-out, ease-out) both;
  }
  [data-slot="away-count-num"] {
    display: inline-block;
    animation: matt-away-count var(--ui-duration-normal) var(--ui-ease-out, ease-out) both;
  }
}`;
