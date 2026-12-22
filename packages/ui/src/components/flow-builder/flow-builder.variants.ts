/**
 * FlowBuilder 的样式定义：槽位类名、状态色表与动效。
 * 颜色取 --ui-* Token 对应的工具类，动效时长取 --ui-duration-* 刻度；
 * 组件无自己的背景，直接坐在宿主页面之上。
 */
import type { FlowBuilderLabels, FlowStatus } from "./flow-builder.types.js";

export const DEFAULT_FLOW_BUILDER_LABELS: FlowBuilderLabels = {
  untitled: "Untitled workflow",
  stepCount: (count) => `${count} ${count === 1 ? "step" : "steps"}`,
  run: "Run test",
  stop: "Stop",
  undo: "Undo",
  hint: "Add steps with the + on each line",
  empty: "No steps yet",
  addTrigger: "Add a trigger",
  addTriggerDetail: "What starts this workflow",
  addAtStart: "Add a step at the start",
  addAtPathStart: (path) => `Add a step at the start of ${path}`,
  addAfter: (step) => `Add a step after ${step}`,
  deleteStep: (step) => `Delete ${step}`,
  deleteHint: "Delete step",
  kindTrigger: "Trigger",
  kindAction: "Action",
  kindAgent: "Agent",
  kindBranch: "If / else",
  kindWait: "Wait",
  statusRunning: "Running",
  statusPassed: "Passed",
  statusFailed: "Failed",
  statusSkipped: "Skipped",
  summaryFailed: (failed, total) => `${failed} of ${total} failed`,
  summaryPassed: (done) => `${done} ${done === 1 ? "step" : "steps"} ran`,
  branchYes: "Yes",
  branchNo: "No",
  announceAdded: (step) => `Added ${step}`,
  announceRemoved: (step) => `Removed ${step}`,
  announceUndone: "Undone",
  elapsed: (ms) => `${(ms / 1000).toFixed(1)}s`,
};

export interface FlowStatusMeta {
  /** 标签底色与文字色 */
  tag: string;
  /** 进度条填充色 */
  meter: string;
}

export const FLOW_STATUS_META: Record<Exclude<FlowStatus, "idle">, FlowStatusMeta> = {
  running: {
    tag: "bg-trail/[.08] text-trail-strong",
    meter: "bg-linear-to-r from-transparent via-trail to-transparent",
  },
  done: { tag: "bg-success/10 text-success", meter: "bg-trail/50" },
  failed: { tag: "bg-destructive/10 text-destructive", meter: "bg-destructive" },
  skipped: {
    tag: "bg-foreground/[.06] text-muted-foreground",
    meter: "bg-transparent",
  },
};

/** 底部汇总徽章的三种语气 */
export const FLOW_SUMMARY_TONE: Record<"ok" | "bad" | "run", string> = {
  ok: "bg-success/10 text-success",
  bad: "bg-destructive/10 text-destructive",
  run: "bg-trail/10 text-trail-strong",
};

export const flowBuilderRoot =
  "@container box-border w-full min-w-0 font-sans text-[13px] leading-5 text-foreground [&_*]:box-border";
export const flowBuilderHead = "flex h-8 items-center gap-3";
export const flowBuilderName = "flex min-w-0 items-baseline gap-2";
export const flowBuilderTitle =
  "m-0 min-w-0 truncate text-[13px] leading-5 font-medium text-foreground";
export const flowBuilderCount = "shrink-0 text-xs leading-4 text-muted-foreground tabular-nums";
export const flowBuilderStop =
  "bg-foreground/[.06] text-foreground shadow-xs hover:bg-foreground/10 active:bg-foreground/15 [&_svg]:size-3 [&_svg]:fill-current";
export const flowBuilderRun =
  "relative ms-auto flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-foreground/95 ps-2 pe-2.5 font-sans text-[12.5px] leading-5 font-medium text-card transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground active:bg-foreground/85 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default disabled:opacity-40 motion-reduce:transition-none [&_svg]:size-3.5 [@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:-inset-y-2 [@media(pointer:coarse)]:after:inset-x-0";
export const flowBuilderFrame =
  "my-1 rounded-md has-[>[data-slot=flow-builder-canvas]:focus-visible]:ring-2 has-[>[data-slot=flow-builder-canvas]:focus-visible]:ring-ring";
export const flowBuilderCanvas =
  "relative cursor-grab overflow-auto overscroll-contain outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
export const flowBuilderFlow = "mx-auto flex w-max min-w-full flex-col items-center px-4 pt-6 pb-7";
export const flowBuilderItem = "flex flex-col items-center";
export const flowBuilderEmpty = "pt-10";

export const flowBuilderStep = "relative w-64 @max-[480px]:w-52";
export const flowBuilderCard =
  "block w-full cursor-pointer appearance-none rounded-lg border-0 bg-transparent p-0 text-start font-sans outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export const flowBuilderDelete =
  "absolute end-1.5 top-1.5 grid size-7 cursor-pointer appearance-none place-items-center rounded-md border-0 bg-transparent p-0 text-destructive outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-destructive/15 [&_svg]:size-3.5 [@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:-inset-2";
export const flowBuilderFace =
  "relative grid grid-cols-[minmax(0,1fr)] grid-rows-[30px_16px_15px] gap-1.5 overflow-hidden rounded-lg bg-card p-2.5 pb-[9px] text-card-foreground shadow-xs ring-[.5px] ring-foreground/[.06] transition-[box-shadow,background-color] duration-(--ui-duration-normal) ease-(--ui-ease-out) group-hover:shadow-sm group-aria-pressed:shadow-md group-aria-pressed:ring-1 group-aria-pressed:ring-foreground/20 motion-reduce:transition-none";
export const flowBuilderFaceSkipped = "bg-transparent shadow-none ring-0 text-muted-foreground";
export const flowBuilderTop = "relative flex items-center gap-2";
export const flowBuilderTile =
  "grid size-6 shrink-0 place-items-center rounded-md bg-foreground/95 text-card [&_svg]:size-3.5";
export const flowBuilderTileQuiet =
  "bg-card text-foreground shadow-xs ring-[.5px] ring-foreground/[.06]";
export const flowBuilderTileSkipped =
  "bg-transparent text-foreground ring-1 ring-border ring-inset";
export const flowBuilderText = "grid min-w-0 flex-1";
export const flowBuilderStepTitle = "truncate text-[13px] leading-4 font-medium";
export const flowBuilderDetail = "truncate text-[11px] leading-[14px] text-muted-foreground";
export const flowBuilderTag =
  "flex h-[18px] shrink-0 items-center gap-1 self-start rounded-sm px-1.5 text-[11px] leading-4 font-medium [&_svg]:size-[11px]";
export const flowBuilderTagIdle = "bg-foreground/[.06] text-muted-foreground";
export const flowBuilderNote =
  "relative overflow-hidden truncate text-xs leading-4 text-muted-foreground";
export const flowBuilderNoteShine =
  "pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-trail/25 to-transparent";
export const flowBuilderMeterRow = "row-start-3 mt-px flex items-center gap-2";
export const flowBuilderMeter =
  "h-[3px] min-w-0 flex-1 overflow-hidden rounded-full bg-foreground/[.06]";
export const flowBuilderMeterFill = "block h-full rounded-full";
export const flowBuilderNum =
  "min-w-[22px] shrink-0 text-end text-[11px] leading-[14px] text-muted-foreground tabular-nums";
export const flowBuilderGlow =
  "pointer-events-none absolute inset-x-0 top-0 h-3/4 bg-linear-to-b from-trail/15 to-transparent motion-reduce:hidden";

export const flowBuilderLink =
  "group/link relative h-12 w-6 shrink-0 data-[position=lead]:h-9 data-[position=tail]:h-10 data-[position=empty]:h-10";
export const flowBuilderLine =
  "absolute inset-y-0 left-1/2 w-[1.5px] origin-top -translate-x-1/2 group-data-[position=tail]/link:bottom-3 group-data-[position=empty]/link:bottom-3";
export const flowBuilderLineIdle = "bg-trail/50";
export const flowBuilderLineLit = "bg-trail/70";
export const flowBuilderLineSkipped =
  "bg-trail/50 [mask-image:repeating-linear-gradient(currentColor_0_3px,transparent_3px_6px)]";
export const flowBuilderDot =
  "absolute -top-[3.5px] left-1/2 size-[7px] -translate-x-1/2 rounded-full bg-card ring-[1.5px] ring-trail/60 ring-inset";
export const flowBuilderDotLit = "ring-trail";
export const flowBuilderPulse =
  "pointer-events-none absolute left-1/2 top-0 size-[5px] -translate-x-1/2 rounded-full bg-trail";
export const flowBuilderPlus =
  "absolute left-1/2 top-1/2 grid size-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none place-items-center rounded-full border-0 bg-card p-0 text-muted-foreground shadow-xs ring-[.5px] ring-foreground/[.06] transition-[color,box-shadow,opacity] duration-(--ui-duration-fast) outline-none group-data-[position=tail]/link:top-[30px] group-data-[position=empty]/link:top-[30px] hover:text-foreground hover:shadow-sm active:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-0 motion-reduce:transition-none [&_svg]:size-3 [@media(pointer:coarse)]:size-7 [@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:-inset-2";

export const flowBuilderFork = "relative flex flex-col items-center";
export const flowBuilderStem = "relative h-[18px] w-[1.5px]";
export const flowBuilderLanes = "flex items-start";
export const flowBuilderLane =
  "relative flex min-w-71 flex-col items-center px-3.5 pt-[18px] @max-[480px]:min-w-59";
/** 分叉横线与圆角肘形：first/middle/last 三种走线 */
export const flowBuilderElbow =
  "pointer-events-none absolute top-0 h-[18px] border-0 border-solid border-trail/50 border-t-[1.5px]";
export const flowBuilderElbowFirst = "start-1/2 end-0 rounded-ss-lg border-s-[1.5px]";
export const flowBuilderElbowLast = "start-0 end-1/2 rounded-se-lg border-e-[1.5px]";
export const flowBuilderElbowMid =
  "inset-x-0 after:absolute after:left-1/2 after:h-full after:w-[1.5px] after:-translate-x-1/2 after:bg-trail/50";
export const flowBuilderElbowDown =
  "absolute left-1/2 top-0 h-[18px] w-[1.5px] -translate-x-1/2 bg-trail/50";
export const flowBuilderPath =
  "max-w-52 truncate rounded-full bg-trail/[.08] px-[7px] text-[11px] leading-[18px] font-medium text-trail-strong";
export const flowBuilderPathSkipped = "line-through";
export const flowBuilderLaneDim =
  "[&_[data-slot=flow-builder-link]]:opacity-50 [&_[data-slot=flow-builder-link]:focus-within]:opacity-100";

export const flowBuilderStart =
  "flex w-64 cursor-pointer appearance-none items-center gap-2 rounded-lg border border-dashed border-input/65 bg-transparent p-2.5 text-left font-sans outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none @max-[480px]:w-52";
export const flowBuilderStartTile =
  "grid size-6 shrink-0 place-items-center rounded-[7px] text-muted-foreground [&_svg]:size-3.5";

export const flowBuilderFoot =
  "flex h-8 items-center gap-2 text-xs leading-4 text-muted-foreground";
export const flowBuilderPill = "rounded px-1.5 text-[11px] leading-[18px] font-medium";
export const flowBuilderFootText = "min-w-0 truncate";
export const flowBuilderUndo =
  "ml-auto flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-1.5 font-sans text-xs leading-4 font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [&_svg]:size-3.5";

export const flowBuilderMenuPopup =
  "grid max-h-(--available-height) w-[248px] max-w-(--available-width) gap-px overflow-y-auto rounded-xl bg-popover p-1 font-sans text-popover-foreground shadow-md ring-[.5px] ring-foreground/[.08] outline-none";
export const flowBuilderMenuItem =
  "flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1 outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground";
export const flowBuilderMenuIcon =
  "grid size-6 shrink-0 place-items-center rounded-[7px] text-foreground [&_svg]:size-3.5";
export const flowBuilderMenuText = "grid min-w-0";
export const flowBuilderMenuTitle = "truncate text-[13px] leading-4 font-medium";
export const flowBuilderMenuDetail = "truncate text-[11px] leading-[14px] text-muted-foreground";

export const flowBuilderMark = "grid size-4 grid-cols-3 place-items-center";
export const flowBuilderMarkCell =
  "size-[3px] rounded-full data-[slot=flow-builder-mark-on]:bg-trail-strong/80 bg-trail/15";

export const flowBuilderMotion = `
@keyframes ui-flow-pulse { from { transform: translateY(0); opacity: 1; } to { transform: translateY(var(--flow-travel, 46px)); opacity: 0; } }
@keyframes ui-flow-glow { from { opacity: 0; transform: translateY(-50%); } to { opacity: 0; transform: translateY(0); } 25% { opacity: 1; } }
@keyframes ui-flow-spin { to { transform: rotate(1turn); } }
@keyframes ui-flow-draw { from { transform: scaleY(0); } }
@keyframes ui-flow-shine { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
@keyframes ui-flow-rise { from { opacity: 0; transform: translateY(6px); } }
@keyframes ui-flow-pop { from { opacity: 0; transform: scale(0.75); } }
@keyframes ui-flow-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
@media (prefers-reduced-motion: no-preference) {
  [data-slot="flow-builder-link"][data-position="lead"] { --flow-travel: 34px; }
  [data-slot="flow-builder-link"] > span:first-child { animation: ui-flow-draw var(--ui-duration-normal) var(--ui-ease-out) backwards; }
  [data-slot="flow-builder-link"] > i:first-of-type:not([data-slot]) { animation: ui-flow-pop var(--ui-duration-fast) var(--ui-ease-out) backwards; }
  [data-slot="flow-builder-step"] [data-tone] { animation: ui-flow-pop var(--ui-duration-normal) var(--ui-ease-out); }
  [data-slot="flow-builder-glow"] { animation: ui-flow-glow calc(var(--ui-duration-slow) * 2) var(--ui-ease-out) both; }
  [data-slot="flow-builder-step"] [data-tone="running"] svg { animation: ui-flow-spin calc(var(--ui-duration-slow) * 2) linear infinite; }
  [data-slot="flow-builder-step"][data-status="running"] [data-slot="flow-builder-fill"] { animation: ui-flow-shine calc(var(--ui-duration-slow) * 3) linear infinite; }
  [data-slot="flow-builder"] [data-slot="flow-builder-pulse"] { animation: ui-flow-pulse calc(var(--ui-duration-slow) * 3) var(--ui-ease-in-out) infinite; }
  [data-slot="flow-builder"] [data-slot="flow-builder-note-shine"] { animation: ui-flow-shine calc(var(--ui-duration-slow) * 4) linear infinite; }
  [data-slot="flow-builder"] [data-slot="flow-builder-step"] { animation: ui-flow-rise var(--ui-duration-normal) var(--ui-ease-out) backwards; animation-delay: var(--flow-delay, 0s); }
  [data-slot="flow-builder"] [data-slot="flow-builder-plus"]:not(:disabled) { animation: ui-flow-pop var(--ui-duration-fast) var(--ui-ease-out) backwards; }
  [data-slot="flow-builder"] [data-status="running"] [data-slot="flow-builder-mark-on"] { animation: ui-flow-twinkle calc(var(--ui-duration-slow) * 3) ease-in-out infinite; }
}`;
