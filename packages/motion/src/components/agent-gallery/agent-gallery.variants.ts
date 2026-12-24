import { cn } from "@matt-ui/utils";
import type { AgentGallerySurface } from "./agent-gallery.types.js";

export const agcRootClass = (surface: AgentGallerySurface, className?: string) =>
  cn(
    "@container/agc relative box-border flex w-full min-w-0 flex-col items-center font-sans text-foreground antialiased",
    surface === "classic"
      ? "rounded-2xl border border-border bg-card px-4 py-6 shadow-xs @[680px]/agc:px-7 @[680px]/agc:py-8"
      : "bg-transparent",
    className,
  );

export const agcHeaderClass = () =>
  "mb-6 flex w-full max-w-[600px] flex-col items-center gap-2 text-center";

export const agcTitleClass = (surface: AgentGallerySurface) =>
  cn(
    "m-0 text-foreground",
    surface === "classic"
      ? "text-2xl leading-8 font-semibold tracking-tight @[640px]/agc:text-[30px] @[640px]/agc:leading-9"
      : "text-2xl leading-8 font-medium tracking-tight @[640px]/agc:text-[28px] @[640px]/agc:leading-9",
  );

export const agcSubtitleClass = () => "m-0 text-sm leading-6 text-muted-foreground";

export const agcStageClass = () =>
  "relative flex h-[430px] w-full items-stretch justify-center gap-2 overflow-hidden rounded-2xl @[640px]/agc:h-[468px] @[640px]/agc:gap-2.5";

export const agcPanelClass = (active: boolean, surface: AgentGallerySurface, distance: number) =>
  cn(
    "group/panel relative box-border shrink-0 overflow-hidden rounded-2xl transition-[width,filter,box-shadow] duration-(--ui-duration-slow) ease-(--ui-ease-standard) motion-reduce:transition-none",
    active ? "w-[min(64%,600px)] saturate-100" : "w-[48px] @[640px]/agc:w-[74px]",
    !active && (distance <= 1 ? "saturate-[0.45]" : "saturate-[0.2]"),
    !active && "hover:saturate-100 focus-within:saturate-100",
    active
      ? surface === "classic"
        ? "border border-border shadow-md"
        : "shadow-[0_0_0_0.5px_var(--ui-border),0_12px_36px_-18px_rgba(0,0,0,0.18)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
    !active && surface === "classic" && "border border-border/60",
  );

export const agcCollapsedBtnClass = () =>
  "relative box-border flex h-full w-full cursor-pointer appearance-none items-end justify-center border-0 bg-transparent p-0 pb-5 text-center outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-3px] focus-visible:outline-ring";

export const agcCollapsedLabelClass = () =>
  "pointer-events-none [writing-mode:vertical-rl] text-[13px] font-medium tracking-[0.08em] text-[#18181b]/70 transition-colors duration-(--ui-duration-fast) group-hover/panel:text-[#18181b] select-none";

export const agcFooterClass = () =>
  "mt-4 flex w-[min(64%,600px)] min-w-[260px] items-start justify-between gap-4";

export const agcCaptionClass = () => "m-0 min-w-0 flex-1 text-sm leading-6 text-muted-foreground";

export const agcNavBtnClass = (surface: AgentGallerySurface) =>
  cn(
    "box-border inline-flex size-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full text-foreground transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border bg-card shadow-xs hover:bg-secondary"
      : "border-0 bg-secondary/75 shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary",
  );

export const agcFileBadgeClass = (kind: "pdf" | "csv") =>
  kind === "pdf"
    ? "inline-flex h-5 shrink-0 items-center rounded-sm bg-palette-red/12 px-1.5 font-mono text-[10px] font-semibold tracking-wide text-palette-red uppercase"
    : "inline-flex h-5 shrink-0 items-center rounded-sm bg-palette-green/12 px-1.5 font-mono text-[10px] font-semibold tracking-wide text-palette-green uppercase";

export const AGC_SCREEN_SHELL_CLASS =
  "flex h-full w-full flex-col overflow-hidden rounded-t-[14px] bg-white text-[#18181b] shadow-[0_18px_42px_-12px_rgba(0,0,0,0.3)] ring-1 ring-black/8 select-none";

export const AGC_SCREEN_TAB_ACTIVE_CLASS =
  "truncate rounded-md bg-white px-2 py-0.5 font-medium text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.08)]";

export const AGC_SCREEN_TAB_IDLE_CLASS = "truncate rounded-md px-2 py-0.5 text-[#71717a]";

export const AGC_SCREEN_KPI_CLASS =
  "flex min-w-0 flex-col gap-1 rounded-lg border border-black/8 bg-[#fafafa] px-2.5 py-2";

export const AGC_SCREEN_SEARCH_CLASS =
  "flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-md border border-black/10 bg-[#fafafa] px-2 text-[11px] text-[#71717a]";

export const AGC_SCREEN_FILTER_CLASS =
  "inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-black/10 bg-white px-2 text-[11px] text-[#52525b]";

export const AGC_SCREEN_ADD_BTN_CLASS =
  "inline-flex h-6 shrink-0 items-center rounded-md bg-[#18181b] px-2 text-[10px] font-medium text-white";

export const AGC_SCREEN_ROW_CLASS =
  "flex items-center gap-2 px-2.5 py-1.5 text-[11px] text-[#27272a]";
