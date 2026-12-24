import { cn } from "@matt-ui/utils";
import type { AgentGroupSurface } from "./agent-group.types.js";

export const AGP_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.85,
} as const;

export const AGP_GLYPH_SPRING = {
  type: "spring",
  stiffness: 460,
  damping: 28,
} as const;

export const AGENT_GROUP_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-agp-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-agp-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-agp-pixel {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}
[data-slot="agp-task-working"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 30%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 70%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-agp-shimmer 2.1s linear infinite;
}
[data-slot="agp-spin"] {
  animation: matt-agp-spin 0.9s linear infinite;
  transform-origin: center;
}
[data-slot="agp-pixel-live"] {
  animation: matt-agp-pixel 1.5s ease-in-out infinite;
}
}`;

export const agpRootClass = (className?: string) =>
  cn(
    "relative box-border inline-flex max-w-full flex-col items-start font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const agpPillClass = (surface: AgentGroupSurface) =>
  cn(
    "relative inline-flex h-[42px] cursor-pointer appearance-none items-center rounded-[21px] pl-1.5 pr-2.5 text-left font-sans text-foreground outline-none transition-shadow duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border bg-card shadow-xs hover:border-border-strong hover:bg-secondary/40"
      : "border-0 bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-4px_rgba(0,0,0,0.14)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_4px_14px_-4px_rgba(0,0,0,0.18)]",
  );

export const agpCardClass = (surface: AgentGroupSurface) =>
  cn(
    "relative w-[340px] max-w-full cursor-pointer overflow-hidden rounded-2xl bg-card text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_14px_34px_-14px_rgba(0,0,0,0.18)]",
  );

export const agpAvatarSizeClass = (size: 30 | 24 | 20 | 16): string => {
  if (size === 30) return "size-[30px]";
  if (size === 24) return "size-6";
  if (size === 20) return "size-5";
  return "size-4";
};

export const agpAvatarClass = (size: 30 | 24 | 20 | 16, stacked: boolean, className?: string) =>
  cn(
    "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-card shadow-[inset_0_0_0_0.5px_var(--ui-border-strong)]",
    agpAvatarSizeClass(size),
    stacked && "ring-2 ring-card",
    className,
  );

export const agpTreeScrollClass = (scrollable: boolean) =>
  cn(
    "m-0 list-none p-0",
    scrollable &&
      "max-h-[265px] overflow-y-auto pr-0.5 pb-3 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  );

export const agpRowClass = (queued: boolean) =>
  cn("relative flex h-[30px] items-center gap-2 pl-[26px]", queued && "opacity-55");

export const agpBranchLineClass = (extendTop: boolean) =>
  cn(
    "pointer-events-none absolute left-[11.25px] w-[11px] rounded-bl-[8px] border-b-[1.5px] border-l-[1.5px] border-border",
    extendTop ? "top-[-10px] h-[26px]" : "top-0 h-[16px]",
  );

export const AGP_CLS = {
  closeBtn:
    "absolute top-2.5 right-2.5 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) after:absolute after:-inset-2 after:content-[''] hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  trunkLine: "pointer-events-none absolute top-[15px] bottom-0 left-[11.25px] w-[1.5px] bg-border",
  messageCard: "mx-3 mt-2 mb-3 rounded-[10px] bg-secondary/80 px-2.5 pt-2 pb-[9px]",
  openHeader: "relative flex items-start gap-2.5 pt-3 pr-11 pb-2.5 pl-3",
  workingBadge:
    "inline-flex shrink-0 items-center rounded-full bg-info-soft px-1.5 py-0.5 text-[10px] leading-3 font-medium text-info tabular-nums",
  scrollFade:
    "pointer-events-none absolute right-3 bottom-1 left-3 h-[22px] bg-gradient-to-t from-card to-transparent",
} as const;

export const agpStateWrapClass = (surface: AgentGroupSurface) =>
  cn(
    "w-[340px] max-w-full rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );
