/**
 * PromptTray 的静态样式变体（同心圆角体系与高对比度语义 Token）。
 */

export const ptRoot = "relative w-full text-[13px] leading-[1.45] text-foreground";

export const ptTrayBase =
  "relative border border-border/80 bg-muted/65 p-1 transition-[border-radius] duration-(--ui-duration-normal) motion-reduce:transition-none";

export const ptTrayEmpty = "rounded-[20px]";

export const ptTrayWithFiles = "rounded-t-[14px] rounded-b-[20px]";

export const ptTrayDragActive = "border-trail bg-trail-soft/45";

export const ptShelfOuter =
  "grid transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none";

export const ptShelfOpen = "grid-rows-[1fr] opacity-100";

export const ptShelfClosed = "grid-rows-[0fr] opacity-0";

export const ptPill =
  "group relative flex h-8 max-w-[224px] shrink-0 items-center gap-1.5 overflow-hidden rounded-[10px] border border-border/80 bg-card pr-1 pl-2 text-left shadow-2xs transition-colors hover:border-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const ptPillRemove =
  "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const ptSheet =
  "relative flex flex-col rounded-[16px] border border-border/80 bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors focus-within:border-border";

export const ptTextarea =
  "max-h-[220px] min-h-[52px] w-full resize-none bg-transparent px-3.5 pt-3 pb-1 text-[13.5px] leading-[22px] text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

export const ptToolbar = "flex flex-wrap items-center justify-between gap-2 px-2.5 pt-1.5 pb-2";

export const ptIconBtn =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const ptIconBtnActive =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg bg-trail-soft/70 text-trail-strong transition-colors hover:bg-trail-soft focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const ptModePill =
  "inline-flex h-7 items-center gap-1.5 rounded-lg border border-border/70 bg-muted/60 px-2 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const ptModelBtn =
  "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const ptSendBtn =
  "inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-foreground text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const ptPopover =
  "fixed z-[var(--ui-z-popover)] w-[272px] max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg";

export const ptModelPopover =
  "fixed z-[var(--ui-z-popover)] w-[228px] max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg";

export const ptMenuItem =
  "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none";

export const ptSwitchTrackOff =
  "relative inline-flex h-4 w-7 shrink-0 items-center rounded-full bg-border transition-colors";

export const ptSwitchTrackOn =
  "relative inline-flex h-4 w-7 shrink-0 items-center rounded-full bg-trail-strong transition-colors";

export const ptThinkingRow = "flex items-center gap-2 px-3 pt-2 pb-1 text-xs text-muted-foreground";

export type PtBadgeTone = "pdf" | "doc" | "sheet" | "code" | "zip" | "txt";

export function ptBadgeColorClass(tone: PtBadgeTone): string {
  switch (tone) {
    case "pdf":
      return "bg-destructive-soft text-destructive";
    case "doc":
      return "bg-trail-soft text-trail-strong";
    case "sheet":
      return "bg-success-soft text-success";
    case "code":
      return "bg-info-soft text-info";
    default:
      return "bg-muted text-muted-foreground";
  }
}
