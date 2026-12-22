/**
 * DocumentExtractionReview 的静态样式变体定义（仅使用 --ui-* 语义 Token）。
 */

export const deRoot =
  "relative w-full overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-sm";

export const deGrid =
  "grid grid-cols-1 gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,46%)_minmax(0,54%)] md:gap-6";

export const deTray =
  "relative flex flex-col items-center justify-center rounded-xl border border-border/60 bg-muted/60 p-4 sm:p-5";

export const dePaper =
  "relative w-full overflow-hidden rounded-[2px] border border-border/70 bg-white text-slate-900 shadow-sm";

export const dePaperCaption =
  "mt-3 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted-foreground tabular-nums";

export const dePanel = "relative flex min-w-0 flex-col gap-4";

export const deMetaLabel =
  "font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground";

export const deTitle = "m-0 text-lg font-semibold tracking-tight text-foreground sm:text-[19px]";

export const deTitleSecondary = "font-normal text-muted-foreground";

export const deSectionBar =
  "flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground";

export const deCheckCard =
  "flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 shadow-sm";

export const deChoicePrimary =
  "inline-flex items-center justify-center rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-colors hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const deChoiceSecondary =
  "inline-flex items-center justify-center rounded-lg border border-border bg-muted/70 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const deQueuedRow =
  "flex items-center justify-between gap-2 rounded-xl border border-warning/25 bg-warning-soft/50 px-3.5 py-2.5 text-[13px]";

export const deBannerOk =
  "flex items-center gap-2 rounded-xl border border-success/25 bg-success-soft/60 px-3.5 py-2.5 text-[13px] font-medium text-success";

export const deBannerHold =
  "flex items-center gap-2 rounded-xl border border-destructive/25 bg-destructive-soft/60 px-3.5 py-2.5 text-[13px] font-medium text-destructive";

export const deFieldRow =
  "group flex w-full items-center justify-between gap-3 rounded-md px-1.5 py-2 text-left text-[13px] transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const deFieldRowPointed =
  "group flex w-full items-center justify-between gap-3 rounded-md bg-trail-soft/60 px-1.5 py-2 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const deCheckedBadge =
  "inline-flex shrink-0 items-center rounded-md border border-border/70 bg-muted px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground";

export const deFooter =
  "mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3.5";

export const deRejectBtn =
  "inline-flex items-center justify-center rounded-lg border border-border bg-muted/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const deApproveBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg bg-foreground px-3.5 py-1.5 text-xs font-medium text-background transition-colors hover:bg-foreground/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const dePostedBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-success/30 bg-success-soft px-3.5 py-1.5 text-xs font-medium text-success";

export type DeBoxVisualState = "idle" | "risk" | "warn" | "info" | "pointed" | "held" | "confirmed";

export function deBoxClass(state: DeBoxVisualState): string {
  switch (state) {
    case "pointed":
      return "border-[1.5px] border-trail bg-trail/[0.14] ring-1 ring-trail/30";
    case "risk":
      return "border-[1.5px] border-destructive bg-destructive/[0.1]";
    case "warn":
      return "border-[1.5px] border-warning bg-warning/[0.12]";
    case "info":
      return "border-[1.5px] border-trail bg-trail/[0.1]";
    case "held":
      return "border border-destructive/45 bg-destructive/[0.06]";
    case "confirmed":
      return "border border-success/55 bg-success/[0.08]";
    default:
      return "border border-trail/35 bg-trail/[0.04]";
  }
}

export function deSeverityTextClass(severity: "risk" | "warn" | "info"): string {
  if (severity === "risk") return "text-destructive";
  if (severity === "warn") return "text-warning";
  return "text-trail-strong";
}

export function deSeverityDotClass(severity: "risk" | "warn" | "info"): string {
  if (severity === "risk") return "bg-destructive";
  if (severity === "warn") return "bg-warning";
  return "bg-trail";
}
