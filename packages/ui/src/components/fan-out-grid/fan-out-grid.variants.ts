/**
 * FanoutGrid 的样式定义：状态色表、槽位类名与轻量动效。
 * 所有颜色取 --ui-* Token 对应的工具类，动效时长取 --ui-duration-* 刻度。
 */
import type { FanoutTaskStatus } from "./fan-out-grid.types.js";

export interface FanoutGridStatusMeta {
  /** 详情胶囊与图例里的英文状态名。 */
  label: string;
  /** 网格格子的底色与描边。 */
  cell: string;
  /** 图例色块的底色与描边。 */
  swatch: string;
  /** 详情状态胶囊的底色与文字色。 */
  pill: string;
}

export const FANOUT_GRID_STATUS_META: Record<FanoutTaskStatus, FanoutGridStatusMeta> = {
  queued: {
    label: "Queued",
    cell: "bg-muted/70 ring-border/40 data-[on=true]:ring-muted-foreground",
    swatch: "bg-muted ring-border",
    pill: "bg-muted text-muted-foreground",
  },
  running: {
    label: "Running",
    cell: "bg-trail/15 ring-trail/35 data-[on=true]:ring-trail-strong dark:bg-trail/20",
    swatch: "bg-trail/25 ring-trail/40",
    pill: "bg-trail/15 text-trail-strong",
  },
  retrying: {
    label: "Retrying",
    cell: "bg-warning/20 ring-warning/40 data-[on=true]:ring-warning dark:bg-warning/25",
    swatch: "bg-warning/30 ring-warning/45",
    pill: "bg-warning/15 text-warning",
  },
  done: {
    label: "Done",
    cell: "bg-success/15 ring-success/15 data-[on=true]:ring-success dark:bg-success/25",
    swatch: "bg-success/30 ring-success/45",
    pill: "bg-success/15 text-success",
  },
  failed: {
    label: "Failed",
    cell: "bg-destructive/20 ring-destructive/45 data-[on=true]:ring-destructive dark:bg-destructive/25",
    swatch: "bg-destructive/30 ring-destructive/50",
    pill: "bg-destructive/15 text-destructive",
  },
};

export const FANOUT_GRID_LEGEND_STATUSES = ["done", "running", "retrying", "failed"] as const;

export const fanoutGridRoot =
  "@container box-border w-full min-w-0 font-sans text-[13px] leading-5 text-foreground [&_*]:box-border";
export const fanoutGridBar = "mb-4 flex flex-wrap items-center gap-x-2 gap-y-1";
export const fanoutGridMark =
  "inline-grid size-4 shrink-0 place-items-center text-trail-strong [&_svg]:size-4";
export const fanoutGridTitle = "min-w-0 truncate text-[13px] leading-5 font-medium text-foreground";
export const fanoutGridJob = "min-w-0 truncate text-[13px] leading-5 text-muted-foreground";
export const fanoutGridSum =
  "ml-auto flex flex-wrap items-center gap-x-3.5 gap-y-0.5 text-xs leading-4 text-muted-foreground tabular-nums @max-[520px]:w-full @max-[520px]:justify-between";
export const fanoutGridSumStrong = "font-semibold text-foreground";
export const fanoutGridPanel =
  "relative grid gap-4 rounded-xl border border-solid border-border/40 bg-card p-4 pt-4 pb-3.5 text-card-foreground shadow-sm @max-[520px]:gap-3 @max-[520px]:p-3";
export const fanoutGridGrid =
  "grid grid-cols-[repeat(auto-fill,minmax(13.5px,1fr))] gap-[3px] rounded-lg p-0.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card @max-[520px]:grid-cols-[repeat(auto-fill,minmax(10px,1fr))] @max-[520px]:gap-[3px]";
export const fanoutGridCell =
  "relative aspect-square min-w-0 overflow-hidden rounded-[3px] ring-1 ring-inset transition-[background-color,box-shadow,opacity,transform] duration-(--ui-duration-normal) ease-(--ui-ease-out) data-[on=true]:scale-[1.3] data-[dim=true]:opacity-20 motion-reduce:transition-none";
export const fanoutGridShine =
  "pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-primary-foreground/55 to-transparent";
export const fanoutGridFoot = "flex flex-wrap items-center gap-x-3 gap-y-2";
export const fanoutGridLegend = "flex flex-wrap items-center gap-x-0.5 gap-y-1 -ml-1.5";
export const fanoutGridKey =
  "flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 font-sans text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-accent aria-pressed:text-foreground motion-reduce:transition-none";
export const fanoutGridKeyCount = "font-medium text-foreground";
export const fanoutGridSwatch = "inline-block size-2.5 shrink-0 rounded-[3px] ring-1 ring-inset";
export const fanoutGridRetry =
  "ml-auto flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 font-sans text-xs leading-4 font-medium text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [&_svg]:size-3.5";
export const fanoutGridTip =
  "absolute z-(--ui-z-tooltip) grid min-w-[168px] max-w-[min(300px,calc(100%_-_16px))] gap-0.5 rounded-xl border border-solid border-border bg-popover p-2.5 text-left text-popover-foreground shadow-md";
export const fanoutGridTipHead = "flex items-start gap-2";
export const fanoutGridTipLabel =
  "min-w-0 text-[13px] leading-5 font-medium break-words text-foreground";
export const fanoutGridTipPill =
  "mt-px shrink-0 rounded-sm px-1.5 text-[11px] leading-[18px] font-medium";
export const fanoutGridTipMeta = "text-xs leading-4 text-muted-foreground";
export const fanoutGridTipResult =
  "mt-0.5 text-[12.5px] leading-[18px] break-words whitespace-pre-line text-foreground/80";
export const fanoutGridTipError = "mt-0.5 text-xs leading-4 break-words text-destructive";
export const fanoutGridEmpty =
  "grid min-h-[96px] place-items-center rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-center";
export const fanoutGridEmptyIcon = "mx-auto mb-1.5 size-4 text-muted-foreground";
export const fanoutGridEmptyTitle = "m-0 text-[13px] leading-5 font-medium text-foreground";
export const fanoutGridEmptyText = "m-0 mt-0.5 text-xs leading-4 text-muted-foreground";

export const fanoutGridMotion = `
@keyframes ui-fanout-shine { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
@keyframes ui-fanout-cell-in { from { opacity: 0; transform: scale(0.75); } }
@keyframes ui-fanout-tip-in { from { opacity: 0; transform: scale(0.97) translateY(3px); } }
@media (prefers-reduced-motion: no-preference) {
  [data-slot="fan-out-grid"] [data-slot="fan-out-grid-shine"] { animation: ui-fanout-shine calc(var(--ui-duration-slow) * 4) linear infinite; }
  [data-slot="fan-out-grid"] [data-slot="fan-out-grid-cell"] { animation: ui-fanout-cell-in var(--ui-duration-normal) var(--ui-ease-out); }
  [data-slot="fan-out-grid"] [data-slot="fan-out-grid-tip"] { animation: ui-fanout-tip-in var(--ui-duration-fast) var(--ui-ease-out); }
}`;
