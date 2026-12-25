import { cn } from "@matt-ui/utils";
import type { MailComposeSurface, MailVariableTone } from "./mail-compose.types.js";

export const MAIL_COMPOSE_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-mcmp-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-mcmp-cursor {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0.15; }
}
@keyframes matt-mcmp-dot {
  0%, 100% { opacity: 0.38; }
  50% { opacity: 1; }
}
[data-slot="mcmp-shimmer"] {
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
  animation: matt-mcmp-shimmer 1.9s linear infinite;
}
[data-slot="mcmp-cursor"] {
  animation: matt-mcmp-cursor 0.9s steps(2, end) infinite;
}
[data-slot="mcmp-ai-dot-active"] {
  animation: matt-mcmp-dot 1.1s ease-in-out infinite;
}
}`;

export const mcmpRootClass = (className?: string) =>
  cn(
    "relative box-border w-full max-w-[560px] @container/mcmp font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const mcmpCardClass = (surface: MailComposeSurface) =>
  cn(
    "relative flex w-full flex-col overflow-visible rounded-[10px] bg-card text-card-foreground",
    surface === "classic"
      ? "border border-border-strong shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_8px_24px_-12px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.04)]",
  );

export const mcmpStateWrapClass = (surface: MailComposeSurface) =>
  cn(
    "w-full rounded-[10px] bg-card",
    surface === "classic"
      ? "border border-border-strong shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

const VARIABLE_TONE_CLASSES: Record<MailVariableTone, string> = {
  purple:
    "bg-[color-mix(in_srgb,var(--ui-palette-purple)_12%,transparent)] text-[color-mix(in_srgb,var(--ui-palette-purple)_60%,var(--ui-foreground))]",
  pink: "bg-[color-mix(in_srgb,var(--ui-palette-pink)_12%,transparent)] text-[var(--ui-commit-release)]",
  blue: "bg-info-soft text-info",
  teal: "bg-[color-mix(in_srgb,var(--ui-palette-teal)_12%,transparent)] text-[color-mix(in_srgb,var(--ui-palette-teal)_58%,var(--ui-foreground))]",
  green: "bg-success-soft text-success",
  amber: "bg-warning-soft text-warning",
};

export const mcmpVariableClass = (tone: MailVariableTone) =>
  cn(
    "mx-[1px] inline-flex items-baseline rounded-[5px] px-1.5 py-[1px] align-baseline text-[13px] leading-[18px] font-medium",
    VARIABLE_TONE_CLASSES[tone],
  );

const AVATAR_TONE_CLASSES = [
  "bg-info-soft text-info",
  "bg-[color-mix(in_srgb,var(--ui-palette-purple)_14%,transparent)] text-[color-mix(in_srgb,var(--ui-palette-purple)_60%,var(--ui-foreground))]",
  "bg-success-soft text-success",
  "bg-[color-mix(in_srgb,var(--ui-palette-pink)_14%,transparent)] text-[var(--ui-commit-release)]",
  "bg-warning-soft text-warning",
] as const;

export const mcmpAvatarToneClass = (seed: number) =>
  AVATAR_TONE_CLASSES[Math.abs(seed) % AVATAR_TONE_CLASSES.length]!;

export const mcmpSendBtnClass = (sent: boolean, disabled: boolean) => {
  const base =
    "inline-flex h-[28px] shrink-0 appearance-none items-center gap-1.5 rounded-[7px] border px-3 text-[12px] leading-none font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
  if (sent) return cn(base, "cursor-default border-transparent bg-success-soft text-success");
  if (disabled) {
    return cn(base, "cursor-not-allowed border-transparent bg-muted text-muted-foreground");
  }
  return cn(
    base,
    "cursor-pointer border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
  );
};

export const MCMP_CLS = {
  headerWrap: "relative flex flex-col gap-1.5 border-b border-border px-4 py-3",
  headerRow: "grid grid-cols-[52px_minmax(0,1fr)] items-center gap-1.5 min-h-[26px]",
  rowLabel: "text-[12.5px] leading-5 font-normal text-muted-foreground select-none",
  chipList: "flex flex-wrap items-center gap-1.5",
  fromChip:
    "inline-flex h-6 max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-[6px] border-0 bg-secondary pl-1 pr-2 text-[12.5px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  rcpShell:
    "group/rcp relative inline-flex h-6 max-w-full items-center rounded-[6px] bg-secondary text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent motion-reduce:transition-none",
  rcpMainBtn:
    "inline-flex h-full min-w-0 cursor-pointer appearance-none items-center gap-1.5 rounded-l-[6px] border-0 bg-transparent pl-1 pr-1.5 text-[12.5px] leading-none font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  rcpRemoveBtn:
    "inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-r-[6px] border-0 bg-transparent p-0 text-muted-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover/rcp:opacity-100 group-focus-within/rcp:opacity-100 hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  overflowChip:
    "inline-flex h-6 cursor-pointer appearance-none items-center gap-1.5 rounded-[6px] border-0 bg-secondary px-1.5 text-[12px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  addBtn:
    "inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-[6px] border-0 bg-transparent px-1.5 text-[12.5px] leading-none font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  popover:
    "absolute top-[calc(100%+6px)] left-0 z-(--ui-z-popover) m-0 w-[236px] max-w-[min(236px,84vw)] rounded-[10px] border border-border bg-popover p-3 text-left text-popover-foreground shadow-md",
  picker:
    "absolute top-[calc(100%+4px)] left-3 right-3 z-(--ui-z-popover) m-0 w-auto rounded-[10px] border border-border bg-popover p-2.5 text-left text-popover-foreground shadow-lg",
  pickerInput:
    "h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12.5px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  pickerOption:
    "flex w-full cursor-pointer appearance-none items-center gap-2 rounded-[7px] border-0 bg-transparent px-2 py-1.5 text-left text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  subjectRow:
    "grid grid-cols-[52px_minmax(0,1fr)] items-center gap-1.5 border-b border-border px-4 py-2.5",
  subjectInput:
    "w-full border-0 bg-transparent p-0 text-[13px] leading-5 font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  bodyWrap: "relative min-h-[168px] px-4 py-3.5",
  bodyLine: "min-h-[24px] text-[13.5px] leading-[24px] text-foreground break-words",
  bodyTextarea:
    "block min-h-[168px] w-full resize-none border-0 bg-transparent p-0 font-sans text-[13.5px] leading-[24px] text-foreground placeholder:text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  linkChip:
    "pointer-events-auto relative z-10 mx-[1px] inline-flex items-center gap-1.5 rounded-[6px] bg-secondary px-1.5 py-[1px] align-baseline text-[12.5px] leading-[18px] font-medium text-foreground no-underline transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  linkBadge:
    "inline-flex size-[15px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground",
  cursor: "ml-0.5 inline-block h-4 w-[1.5px] rounded-full bg-signal align-middle",
  attachRow: "flex flex-wrap items-center gap-1.5 border-t border-border/60 px-4 py-2",
  attachPill:
    "inline-flex h-6 max-w-[200px] items-center gap-1.5 rounded-[6px] border border-border bg-secondary/70 pl-2 pr-1 text-[11.5px] text-foreground",
  promptBar: "flex items-center gap-2 border-t border-border/70 bg-secondary/35 px-3 py-2",
  footer: "flex h-11 items-center justify-between gap-2 border-t border-border px-3",
  iconBtn:
    "inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[7px] border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  aiSplit: "inline-flex h-7 items-center rounded-[7px] border border-border bg-card shadow-2xs",
  aiDraftBtn:
    "inline-flex h-full cursor-pointer appearance-none items-center gap-1.5 rounded-l-[6px] border-0 bg-transparent px-2 text-[12px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  aiModelBtn:
    "inline-flex h-full cursor-pointer appearance-none items-center gap-1 rounded-r-[6px] border-0 bg-transparent px-1.5 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  modelMenu:
    "absolute bottom-[calc(100%+6px)] left-0 z-(--ui-z-popover) m-0 min-w-[168px] list-none rounded-[9px] border border-border bg-popover p-1 text-popover-foreground shadow-md",
  modelOption:
    "flex w-full cursor-pointer appearance-none items-center gap-2 rounded-[6px] border-0 bg-transparent px-2 py-1.5 text-left text-[12px] leading-4 text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  discardBtn:
    "inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[7px] border-0 bg-transparent px-2.5 text-[12px] leading-none font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none @max-[420px]/mcmp:hidden",
} as const;
