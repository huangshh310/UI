// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * FlowBuilder：自上而下的自动化流程，就地搭建——每条线上的「+」加一步，
 * If / else 分叉出命名路径，测试运行让光点沿线流动并逐步点亮。
 * 第一步是触发器；运行状态由外部 status 喂入，耗时由组件从状态变化测量。
 */

import { cn } from "@/lib/utils";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import {
  CalendarClock,
  Check,
  ClipboardList,
  Clock,
  Database,
  GitFork,
  Globe,
  Hash,
  ListChecks,
  LoaderCircle,
  Mail,
  MessageSquare,
  Play,
  Plus,
  Square,
  Trash2,
  Undo2,
  User,
  Webhook,
  X,
  Zap,
} from "lucide-react";
import {
  type ComponentProps,
  type ComponentType,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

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
/** 步骤类别：触发器、普通动作、智能体、条件分支、等待 */
export type FlowStepKind = "trigger" | "action" | "agent" | "branch" | "wait";

/** 步骤图标名；agent 步骤忽略 icon，显示像素点阵标记 */
export type FlowStepIcon =
  | "webhook"
  | "schedule"
  | "form"
  | "mail"
  | "message"
  | "slack"
  | "database"
  | "http"
  | "wait"
  | "branch"
  | "user"
  | "task"
  | "flash";

/** 测试运行中单个步骤（或整条路径）的状态 */
export type FlowStatus = "idle" | "running" | "done" | "failed" | "skipped";

/** 按步骤 id / 路径 id 索引的运行状态；路径 id 设为 skipped 时整条路径淡出 */
export type FlowStatusMap = Record<string, FlowStatus>;

/** If / else 的一条命名路径，内部是独立的步骤序列 */
export interface FlowPath {
  id: string;
  label: string;
  steps: FlowStep[];
}

/** 流程中的一个步骤；note 是运行时闪烁的那行说明 */
export interface FlowStep {
  id: string;
  kind: FlowStepKind;
  title: string;
  detail?: string;
  note?: string;
  icon?: FlowStepIcon;
  /** 仅 kind 为 branch 时有意义 */
  paths?: FlowPath[];
}

/** 「+」菜单提供的步骤模板；paths 命名新 If / else 的路径 */
export interface FlowTemplate {
  kind: FlowStepKind;
  title: string;
  detail?: string;
  icon?: FlowStepIcon;
  paths?: Array<{ id?: string; label: string }>;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface FlowBuilderLabels {
  /** 未提供 name 时的工作流名称 */
  untitled: string;
  stepCount: (count: number) => string;
  run: string;
  stop: string;
  undo: string;
  /** 未运行且无错误时底部的操作提示 */
  hint: string;
  /** 只读或没有模板时空流程的提示 */
  empty: string;
  addTrigger: string;
  addTriggerDetail: string;
  addAtStart: string;
  addAtPathStart: (path: string) => string;
  addAfter: (step: string) => string;
  deleteStep: (step: string) => string;
  deleteHint: string;
  kindTrigger: string;
  kindAction: string;
  kindAgent: string;
  kindBranch: string;
  kindWait: string;
  statusRunning: string;
  statusPassed: string;
  statusFailed: string;
  statusSkipped: string;
  summaryFailed: (failed: number, total: number) => string;
  summaryPassed: (done: number) => string;
  /** If / else 模板未命名路径时的两条默认路径名 */
  branchYes: string;
  branchNo: string;
  announceAdded: (step: string) => string;
  announceRemoved: (step: string) => string;
  announceUndone: string;
  /** 步骤耗时，入参为毫秒 */
  elapsed: (ms: number) => string;
}

export interface FlowBuilderProps extends Omit<ComponentProps<"div">, "onSelect"> {
  /** 工作流名称，显示在头部；省略时为 labels.untitled */
  name?: ReactNode;
  /** 受控流程；第一步是触发器 */
  steps?: FlowStep[];
  /** 非受控初始流程 */
  defaultSteps?: FlowStep[];
  /** 每次添加、移动、删除后回调 */
  onStepsChange?: (steps: FlowStep[]) => void;
  /** 「+」菜单提供的模板；为空时不渲染「+」 */
  templates?: FlowTemplate[];
  /** 流程为空时「Add a trigger」提供的模板；为空时只显示空态提示 */
  triggers?: FlowTemplate[];
  /** 测试运行状态，按步骤 id 索引 */
  status?: FlowStatusMap;
  /** 受控选中步骤 */
  selected?: string | null;
  /** 非受控初始选中 */
  defaultSelected?: string | null;
  /** 选中变化回调，用于打开自己的检查器 */
  onSelect?: (id: string | null) => void;
  /** 点击 Run test；需要至少两个步骤才可运行 */
  onRun?: () => void;
  /** 运行中点击 Stop */
  onStop?: () => void;
  /** 画布高度（px），内部滚动与平移 */
  height?: number;
  /** 只读：可选中与运行，但不能添加、移动、删除或撤销 */
  readOnly?: boolean;
  /** 禁用：在只读基础上禁止选中与运行 */
  disabled?: boolean;
  /** 流程校验错误，显示在底部并以 role="alert" 播报 */
  error?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<FlowBuilderLabels>;
}
interface FlowActionsOptions {
  control: FlowStepsControl;
  selectedId: string | null;
  select: (id: string | null) => void;
  announce: (text: string) => void;
  requestFocus: (id: string | null) => void;
  labels: FlowBuilderLabels;
}

interface FlowActions {
  insert: (pathId: string | null, index: number, template: FlowTemplate) => void;
  move: (id: string, delta: -1 | 1) => void;
  remove: (id: string) => void;
  undo: () => void;
}

function useFlowActions(options: FlowActionsOptions): FlowActions {
  const { control, selectedId, select, announce, requestFocus, labels } = options;
  const { steps, commit } = control;
  const insert = useCallback(
    (pathId: string | null, index: number, template: FlowTemplate) => {
      const step = flowFromTemplate(template, labels);
      commit(flowInsert(steps, { pathId, index }, step));
      announce(labels.announceAdded(step.title));
      requestFocus(step.id);
    },
    [steps, commit, announce, requestFocus, labels],
  );
  const move = useCallback(
    (id: string, delta: -1 | 1) => {
      const next = flowMove(steps, id, delta);
      if (next === steps) return;
      commit(next);
      requestFocus(id);
    },
    [steps, commit, requestFocus],
  );
  const remove = useCallback(
    (id: string) => {
      const target = flowEntries(steps).find((entry) => entry.step.id === id);
      const result = flowRemove(steps, id);
      commit(result.steps);
      if (selectedId === id) select(null);
      announce(labels.announceRemoved(target?.step.title ?? id));
      requestFocus(result.focusId);
    },
    [steps, commit, selectedId, select, announce, requestFocus, labels],
  );
  const undo = useCallback(() => {
    control.undo();
    announce(labels.announceUndone);
  }, [control, announce, labels]);
  return { insert, move, remove, undo };
}
interface FlowPanControl {
  panning: boolean;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
}

/** 画布拖拽平移：只在空白处按下才平移，不干扰按钮 */
function useFlowPan(canvasRef: RefObject<HTMLDivElement | null>): FlowPanControl {
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [panning, setPanning] = useState(false);
  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || event.button !== 0) return;
      if ((event.target as HTMLElement).closest("button, [role='menu']")) return;
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        left: canvas.scrollLeft,
        top: canvas.scrollTop,
      };
      setPanning(true);
      canvas.setPointerCapture(event.pointerId);
    },
    [canvasRef],
  );
  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const canvas = canvasRef.current;
      const start = drag.current;
      if (!canvas || !start) return;
      canvas.scrollLeft = start.left - (event.clientX - start.x);
      canvas.scrollTop = start.top - (event.clientY - start.y);
    },
    [canvasRef],
  );
  const endPan = useCallback(() => {
    drag.current = null;
    setPanning(false);
  }, []);
  return { panning, onPointerDown, onPointerMove, onPointerUp: endPan, onPointerCancel: endPan };
}

/** 只滚动画布，不挪动页面或抢焦点。节点已完整露出时保留手动平移位置。 */
function followStep(canvas: HTMLDivElement, step: HTMLElement) {
  const frame = canvas.getBoundingClientRect();
  const rect = step.getBoundingClientRect();
  const outsideY = rect.top < frame.top + 20 || rect.bottom > frame.bottom - 20;
  const outsideX = rect.left < frame.left + 16 || rect.right > frame.right - 16;
  if (!outsideY && !outsideX) return;
  // 给下一条连线留出空间，同时让当前分支与上游步骤仍然可见。
  const margin = Math.min(56, Math.max(0, (frame.height - rect.height) / 2));
  const top =
    canvas.scrollTop +
    (rect.top < frame.top + 20
      ? rect.top - frame.top - margin
      : rect.bottom - frame.bottom + margin);
  const left = canvas.scrollLeft + rect.left - frame.left - (frame.width - rect.width) / 2;
  canvas.scrollTo({
    top: outsideY
      ? Math.max(0, Math.min(top, canvas.scrollHeight - frame.height - 24))
      : canvas.scrollTop,
    left: outsideX ? left : canvas.scrollLeft,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}

function useFlowCenter(canvasRef: RefObject<HTMLDivElement | null>, activeId?: string) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const direction = getComputedStyle(canvas).direction === "rtl" ? -1 : 1;
    canvas.scrollLeft = (direction * (canvas.scrollWidth - canvas.clientWidth)) / 2;
  }, [canvasRef]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas?.clientHeight || activeId === undefined) return;
    const step = canvas.querySelector<HTMLElement>(
      '[data-slot="flow-builder-step"][data-status="running"]',
    );
    if (step) followStep(canvas, step);
  }, [canvasRef, activeId]);
}

interface FlowKeyboardOptions {
  steps: readonly FlowStep[];
  rootRef: RefObject<HTMLDivElement | null>;
  onSelect: (id: string | null) => void;
  /** 只读时传入空操作 */
  onMove: (id: string, delta: -1 | 1) => void;
  onRemove?: (id: string) => void;
  /** 只读时传入空操作 */
  onUndo: () => void;
}

/** 聚焦某个步骤卡片 */
function focusFlowStep(root: HTMLElement | null, id: string | null) {
  if (!root || !id) return;
  const card = root.querySelector<HTMLButtonElement>(
    `[data-step="${id}"] [data-slot="flow-builder-card"]`,
  );
  card?.focus();
}

/** 阅读顺序跳转键 → 目标下标；非跳转键返回 null */
function readingJump(key: string, index: number, length: number): number | null {
  if (key === "ArrowDown") return index + 1;
  if (key === "ArrowUp") return index - 1;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return null;
}

/** 修饰键与编辑键的动作表；命中返回动作，未命中返回 null */
function editAction(
  event: KeyboardEvent<HTMLButtonElement>,
  id: string,
  options: FlowKeyboardOptions,
): (() => void) | null {
  const key = event.key;
  if ((event.metaKey || event.ctrlKey) && key.toLowerCase() === "z") return options.onUndo;
  if (event.altKey && key === "ArrowUp") return () => options.onMove(id, -1);
  if (event.altKey && key === "ArrowDown") return () => options.onMove(id, 1);
  if (key === "Backspace") return () => options.onRemove?.(id);
  if (key === "Escape") return () => options.onSelect(null);
  return null;
}

/** 步骤卡片上的按键：方向键在阅读顺序中移动，Alt+方向排序，Backspace 删除，Cmd/Ctrl+Z 撤销 */
function useFlowKeyboard(options: FlowKeyboardOptions) {
  const { steps, rootRef } = options;
  return useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, id: string) => {
      const action = editAction(event, id, options);
      if (action) {
        if (event.key !== "Escape") event.preventDefault();
        action();
        return;
      }
      const entries: FlowEntry[] = flowEntries(steps);
      const index = entries.findIndex((entry) => entry.step.id === id);
      const jump = index < 0 ? null : readingJump(event.key, index, entries.length);
      if (jump === null) return;
      event.preventDefault();
      const target = entries[Math.max(0, Math.min(entries.length - 1, jump))];
      if (target) focusFlowStep(rootRef.current, target.step.id);
    },
    [steps, rootRef, options],
  );
}

/** 结构变更后聚焦目标步骤；rAF 里执行，晚于 Base UI Menu 关闭时的焦点归还 */
function useFlowFocusAfterRemove(rootRef: RefObject<HTMLDivElement | null>) {
  const pending = useRef<string | null | undefined>(undefined);
  const request = useCallback((id: string | null) => {
    pending.current = id;
  }, []);
  useEffect(() => {
    if (pending.current === undefined) return;
    // 不挂清理：每次提交的 effect 重跑不得取消尚未执行的聚焦帧；
    // 回调执行时若组件已卸载，rootRef.current 为 null，自然空操作。
    requestAnimationFrame(() => {
      const id = pending.current;
      if (id === undefined) return;
      pending.current = undefined;
      if (id === null) {
        rootRef.current
          ?.querySelector<HTMLButtonElement>("[data-slot='flow-builder-start']")
          ?.focus();
        return;
      }
      focusFlowStep(rootRef.current, id);
    });
  });
  return request;
}
interface FlowController {
  rootRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  pan: FlowPanControl;
  /** 生效的步骤序列（受控优先，内部兜底） */
  steps: FlowStep[];
  labels: FlowBuilderLabels;
  count: number;
  running: boolean;
  runDisabled: boolean;
  showRun: boolean;
  summary: FlowRunSummary | null;
  canUndo: boolean;
  message: string;
  ctx: FlowTreeContext;
  onUndo: () => void;
}

const noop = () => {};

/** 选中切换：再点一次取消选中 */
function useFlowSelect(
  selected: string | null | undefined,
  defaultSelected: string | null,
  onSelect: ((id: string | null) => void) | undefined,
) {
  const [selectedId, setSelectedId] = useFlowValue<string | null>(selected, defaultSelected);
  const select = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      onSelect?.(id);
    },
    [setSelectedId, onSelect],
  );
  const toggle = useCallback(
    (id: string) => select(selectedId === id ? null : id),
    [select, selectedId],
  );
  return { selectedId, select, toggle };
}

interface FlowTreeContextOptions {
  props: FlowBuilderProps;
  steps: FlowStep[];
  rootRef: React.RefObject<HTMLDivElement | null>;
  selectedId: string | null;
  timing: FlowTiming;
  labels: FlowBuilderLabels;
  uid: string;
  select: (id: string | null) => void;
  toggle: (id: string) => void;
  actions: FlowActions;
  readOnly: boolean;
}

/** 组装渲染上下文：键盘处理器 + 树所需的状态与回调；只读时不提供任何结构编辑出口 */
function useFlowTreeContext(options: FlowTreeContextOptions): FlowTreeContext {
  const { props, steps, rootRef, selectedId, timing, labels, uid, select, toggle, actions } =
    options;
  const running = timing.activeId !== undefined;
  const onRemove = options.readOnly || running ? undefined : actions.remove;
  const onStepKeyDown = useFlowKeyboard({
    steps,
    rootRef,
    onSelect: select,
    onMove: options.readOnly ? noop : actions.move,
    onRemove,
    onUndo: options.readOnly ? noop : actions.undo,
  });
  return {
    status: props.status,
    selectedId,
    elapsed: timing.elapsed,
    running,
    disabled: Boolean(props.disabled),
    templates: props.templates ?? [],
    labels,
    statusId: (id) => `${uid}-${id}-st`,
    onSelect: toggle,
    onRemove,
    onStepKeyDown,
    onInsert: options.readOnly ? undefined : actions.insert,
  };
}

/** 选中、播报与结构变更动作的接线 */
function useFlowWiring(
  props: FlowBuilderProps,
  control: FlowStepsControl,
  labels: FlowBuilderLabels,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { selectedId, select, toggle } = useFlowSelect(
    props.selected,
    props.defaultSelected ?? null,
    props.onSelect,
  );
  const { message, announce } = useFlowAnnouncement();
  const requestFocus = useFlowFocusAfterRemove(rootRef);
  const actions = useFlowActions({ control, selectedId, select, announce, requestFocus, labels });
  return { rootRef, selectedId, select, toggle, message, actions };
}

function useFlowController(props: FlowBuilderProps): FlowController {
  const { onRun, steps: controlledSteps, defaultSteps, onStepsChange, status } = props;
  const labels = useMemo(
    () => ({ ...DEFAULT_FLOW_BUILDER_LABELS, ...props.labels }),
    [props.labels],
  );
  const readOnly = Boolean(props.readOnly || props.disabled);
  const canvasRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const control = useFlowSteps(controlledSteps, defaultSteps, onStepsChange);
  const { steps } = control;
  const wiring = useFlowWiring(props, control, labels);
  const timing = useFlowTiming(status);
  const pan = useFlowPan(canvasRef);
  useFlowCenter(canvasRef, timing.activeId);
  const ctx = useFlowTreeContext({ props, steps, timing, labels, uid, readOnly, ...wiring });
  const entries = flowEntries(steps);
  const count = entries.length;
  const running = ctx.running;
  return {
    rootRef: wiring.rootRef,
    canvasRef,
    pan,
    steps,
    labels,
    count,
    running,
    runDisabled: Boolean(props.disabled) || (!running && (!onRun || count < 2)),
    showRun: Boolean(onRun) || running,
    summary: flowSummary(entries, status, labels),
    canUndo: control.canUndo && !readOnly,
    message: wiring.message,
    ctx,
    onUndo: wiring.actions.undo,
  };
}
/** 受控优先、内部兜底的值 */
function useFlowValue<T>(controlled: T | undefined, initial: T): [T, (next: T) => void] {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled !== undefined ? controlled : inner;
  const set = useCallback(
    (next: T) => {
      if (controlled === undefined) setInner(next);
    },
    [controlled],
  );
  return [value, set];
}

interface FlowStepsControl {
  steps: FlowStep[];
  /** 提交一次结构变更：入撤销栈、更新值并回调 */
  commit: (next: FlowStep[]) => void;
  undo: () => void;
  canUndo: boolean;
}

function useFlowSteps(
  controlled: FlowStep[] | undefined,
  defaultSteps: FlowStep[] | undefined,
  onStepsChange: ((steps: FlowStep[]) => void) | undefined,
): FlowStepsControl {
  const [steps, setSteps] = useFlowValue<FlowStep[]>(controlled, defaultSteps ?? []);
  const history = useRef<FlowStep[][]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const commit = useCallback(
    (next: FlowStep[]) => {
      history.current.push(steps);
      setCanUndo(true);
      setSteps(next);
      onStepsChange?.(next);
    },
    [steps, setSteps, onStepsChange],
  );
  const undo = useCallback(() => {
    const previous = history.current.pop();
    if (!previous) return;
    setCanUndo(history.current.length > 0);
    setSteps(previous);
    onStepsChange?.(previous);
  }, [setSteps, onStepsChange]);
  return { steps, commit, undo, canUndo };
}

interface FlowTiming {
  /** 每步耗时（ms）；运行中的步骤给已耗时 */
  elapsed: Record<string, number>;
  activeId?: string;
}

interface TimingState {
  starts: Record<string, number>;
  finals: Record<string, number>;
  now: number;
}

/** 从 status 快照推进计时：running 记开始，离开 running 记结束 */
function advanceTiming(
  state: TimingState,
  status: FlowStatusMap | undefined,
  now: number,
): TimingState {
  // 只保留本轮快照中的计时，停止或重跑时不继承上次耗时。
  const starts: Record<string, number> = Object.create(null);
  const finals: Record<string, number> = Object.create(null);
  for (const [id, value] of Object.entries(status ?? {})) {
    const start = Object.hasOwn(state.starts, id) ? state.starts[id] : undefined;
    if (value === "running") {
      starts[id] = start ?? now;
    } else if (value === "done" || value === "failed") {
      if (start !== undefined) finals[id] = now - start;
      else if (Object.hasOwn(state.finals, id)) finals[id] = state.finals[id]!;
    }
  }
  return { starts, finals, now };
}

/**
 * 从 status 变化测量每步耗时。状态快照在渲染期推进（adjust-state-during-render），
 * 运行中由 100ms 心跳驱动刷新；结束后保留最终值。
 */
function useFlowTiming(status: FlowStatusMap | undefined): FlowTiming {
  const [state, setState] = useState<TimingState>({ starts: {}, finals: {}, now: 0 });
  const [seen, setSeen] = useState<FlowStatusMap | undefined>(undefined);
  // 渲染期对齐状态快照（adjust-state-during-render）：计时起点取自状态变化这一外部事件
  if (seen !== status) {
    setSeen(status);
    setState((current) => advanceTiming(current, status, performance.now()));
  }
  const activeId = Object.keys(state.starts)[0];
  useEffect(() => {
    if (activeId === undefined) return undefined;
    const timer = window.setInterval(() => {
      setState((current) => ({ ...current, now: performance.now() }));
    }, 100);
    return () => window.clearInterval(timer);
  }, [activeId]);

  if (activeId === undefined) return { elapsed: state.finals };
  const elapsed: Record<string, number> = Object.assign(Object.create(null), state.finals);
  for (const [id, start] of Object.entries(state.starts)) {
    elapsed[id] = Math.max(0, state.now - start);
  }
  return { elapsed, activeId };
}

/** 礼貌播报：运行结果、删除与撤销 */
function useFlowAnnouncement() {
  const [message, setMessage] = useState("");
  const announce = useCallback((text: string) => setMessage(text), []);
  return { message, announce };
}
interface FlowLinkProps {
  /** 线的点亮程度：idle 未到达、lit 已经过、skipped 跳过 */
  tone: "idle" | "lit" | "skipped";
  /** 是否有光点正在沿线下行 */
  running: boolean;
  /** 「+」的无障碍名称，说明加在哪里 */
  label: string;
  templates: readonly FlowTemplate[];
  /** 省略时（只读或没有模板）不渲染「+」 */
  onPick?: (template: FlowTemplate) => void;
  position: "between" | "lead" | "tail" | "empty";
  locked: boolean;
}

/** 菜单里的一项：图标 + 标题 + 详情 */
function TemplateItem({
  template,
  onPick,
}: {
  template: FlowTemplate;
  onPick: (template: FlowTemplate) => void;
}) {
  return (
    <BaseMenu.Item className={flowBuilderMenuItem} onClick={() => onPick(template)}>
      <span className={flowBuilderMenuIcon}>
        {template.kind === "agent" ? <FlowMark /> : <FlowIcon icon={template.icon ?? "flash"} />}
      </span>
      <span className={flowBuilderMenuText}>
        <span className={flowBuilderMenuTitle}>{template.title}</span>
        {template.detail && <span className={flowBuilderMenuDetail}>{template.detail}</span>}
      </span>
    </BaseMenu.Item>
  );
}

/** 模板菜单弹层：真菜单，打开即聚焦首项，Esc 归还焦点 */
function FlowTemplateMenu({
  label,
  templates,
  onPick,
  children,
}: Pick<FlowLinkProps, "label" | "templates"> & {
  onPick: (template: FlowTemplate) => void;
  children: React.ReactNode;
}) {
  return (
    <BaseMenu.Root>
      {children}
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          side="bottom"
          align="center"
          sideOffset={6}
          className="z-(--ui-z-popover)"
        >
          <BaseMenu.Popup
            data-slot="flow-builder-menu"
            className={flowBuilderMenuPopup}
            aria-label={label}
          >
            {templates.map((template, index) => (
              <TemplateItem
                key={`${template.kind}-${template.title}-${index}`}
                template={template}
                onPick={onPick}
              />
            ))}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}

/** 「+」按钮与模板菜单 */
function PlusMenu({
  label,
  templates,
  onPick,
  locked,
}: Pick<FlowLinkProps, "label" | "templates" | "locked"> & {
  onPick: (template: FlowTemplate) => void;
}) {
  return (
    <FlowTemplateMenu label={label} templates={templates} onPick={onPick}>
      <BaseMenu.Trigger
        data-slot="flow-builder-plus"
        disabled={locked}
        className={flowBuilderPlus}
        render={<button type="button" aria-label={label} />}
      >
        <Plus aria-hidden="true" />
      </BaseMenu.Trigger>
    </FlowTemplateMenu>
  );
}

function FlowLink({ tone, running, position, onPick, ...menu }: FlowLinkProps) {
  const dot = position === "between" || position === "tail";
  const line =
    tone === "skipped"
      ? flowBuilderLineSkipped
      : tone === "lit"
        ? flowBuilderLineLit
        : flowBuilderLineIdle;
  return (
    <div
      data-slot="flow-builder-link"
      data-position={position}
      data-flow={tone}
      className={flowBuilderLink}
    >
      <span className={cn(flowBuilderLine, line)} aria-hidden="true" />
      {dot && (
        <i className={cn(flowBuilderDot, tone === "lit" && flowBuilderDotLit)} aria-hidden="true" />
      )}
      {running && (
        <i data-slot="flow-builder-pulse" className={flowBuilderPulse} aria-hidden="true" />
      )}
      {onPick && <PlusMenu {...menu} onPick={onPick} />}
    </div>
  );
}
const ICONS: Record<FlowStepIcon, ComponentType<{ "aria-hidden"?: boolean | "true" }>> = {
  webhook: Webhook,
  schedule: CalendarClock,
  form: ClipboardList,
  mail: Mail,
  message: MessageSquare,
  slack: Hash,
  database: Database,
  http: Globe,
  wait: Clock,
  branch: GitFork,
  user: User,
  task: ListChecks,
  flash: Zap,
};

function FlowIcon({ icon }: { icon: FlowStepIcon }) {
  const Glyph = ICONS[icon] ?? Zap;
  return <Glyph aria-hidden="true" />;
}

/** 点阵从左上到右下分批闪烁。 */
const MARK_CELLS = [true, true, true, false, true, false, true, false, true];

function FlowMark() {
  return (
    <span data-slot="flow-builder-mark" className={flowBuilderMark} aria-hidden="true">
      {MARK_CELLS.map((on, index) => (
        <i
          key={index}
          data-slot={on ? "flow-builder-mark-on" : undefined}
          className={flowBuilderMarkCell}
          style={
            on
              ? {
                  animationDelay: `calc(var(--ui-duration-slow) * ${Math.floor(index / 3) + (index % 3)} / 3)`,
                }
              : undefined
          }
        />
      ))}
    </span>
  );
}
/** 步骤在流程中的位置：主序列，或某条路径内部 */
interface FlowLocation {
  pathId: string | null;
  index: number;
}

/** 阅读顺序中的一个节点 */
interface FlowEntry {
  step: FlowStep;
  location: FlowLocation;
}

let uid = 0;
/** 生成组件内部使用的唯一 id */
const flowUid = (prefix: string) => `${prefix}-${++uid}`;

/** 按阅读顺序展开全部步骤：主序列，遇到 branch 依次进入各路径 */
function flowEntries(steps: readonly FlowStep[]): FlowEntry[] {
  const out: FlowEntry[] = [];
  steps.forEach((step, index) => {
    out.push({ step, location: { pathId: null, index } });
    for (const path of step.paths ?? []) {
      path.steps.forEach((inner, innerIndex) => {
        out.push({ step: inner, location: { pathId: path.id, index: innerIndex } });
      });
    }
  });
  return out;
}

/** 找到步骤所在位置 */
function flowLocate(steps: readonly FlowStep[], id: string): FlowLocation | null {
  const found = flowEntries(steps).find((entry) => entry.step.id === id);
  return found ? found.location : null;
}

/** 取出某个位置所在的序列 */
function listAt(steps: readonly FlowStep[], pathId: string | null): readonly FlowStep[] {
  if (pathId === null) return steps;
  for (const step of steps) {
    const path = step.paths?.find((candidate) => candidate.id === pathId);
    if (path) return path.steps;
  }
  return [];
}

/** 在指定位置替换序列；pathId 为 null 时替换主序列 */
function withList(
  steps: readonly FlowStep[],
  pathId: string | null,
  next: readonly FlowStep[],
): FlowStep[] {
  if (pathId === null) return [...next];
  return steps.map((step) => {
    if (!step.paths?.some((path) => path.id === pathId)) return step;
    return {
      ...step,
      paths: step.paths.map((path) => (path.id === pathId ? { ...path, steps: [...next] } : path)),
    };
  });
}

/** 在位置处插入一个步骤 */
function flowInsert(
  steps: readonly FlowStep[],
  location: FlowLocation,
  step: FlowStep,
): FlowStep[] {
  const list = listAt(steps, location.pathId);
  const next = [...list.slice(0, location.index), step, ...list.slice(location.index)];
  return withList(steps, location.pathId, next);
}

interface FlowRemoval {
  steps: FlowStep[];
  /** 删除后应获得焦点的步骤 id（被删步骤的前一个） */
  focusId: string | null;
}

/** branch 被删时接回主序列的步骤：第一条路径的内容 */
function promotedSteps(step: FlowStep): FlowStep[] {
  if (step.kind !== "branch") return [];
  return step.paths?.[0]?.steps ?? [];
}

/**
 * 删除步骤：branch 被删时把第一条路径的步骤接回主序列；
 * 焦点交给被删步骤的前一个（同序列内）；路径删空时回退到阅读顺序的前一步。
 */
function flowRemove(steps: readonly FlowStep[], id: string): FlowRemoval {
  const entries = flowEntries(steps);
  const at = entries.findIndex((entry) => entry.step.id === id);
  const entry = entries[at];
  if (!entry) return { steps: [...steps], focusId: null };
  const { pathId, index } = entry.location;
  const list = listAt(steps, pathId);
  const nextList = [
    ...list.slice(0, index),
    ...promotedSteps(entry.step),
    ...list.slice(index + 1),
  ];
  const next = withList(steps, pathId, nextList);
  const focus = nextList[index - 1] ?? nextList[index] ?? entries[at - 1]?.step;
  return { steps: next, focusId: focus ? focus.id : null };
}

/** 在同序列内上移/下移一步；越界时返回原数组引用（调用方据此判断无变更） */
function flowMove(steps: readonly FlowStep[], id: string, delta: -1 | 1): FlowStep[] {
  const location = flowLocate(steps, id);
  if (!location) return steps as FlowStep[];
  const list = listAt(steps, location.pathId);
  const target = location.index + delta;
  if (target < 0 || target >= list.length) return steps as FlowStep[];
  if (list[target]?.kind === "trigger" || list[location.index]?.kind === "trigger")
    return steps as FlowStep[];
  const next = [...list];
  const moved = next.splice(location.index, 1)[0];
  if (!moved) return steps as FlowStep[];
  next.splice(target, 0, moved);
  return withList(steps, location.pathId, next);
}

/** 由模板实例化一个新步骤；branch 模板的 paths 变成空的命名路径 */
function flowFromTemplate(template: FlowTemplate, labels: FlowBuilderLabels): FlowStep {
  const step: FlowStep = {
    id: flowUid("step"),
    kind: template.kind,
    title: template.title,
    detail: template.detail,
    icon: template.icon,
  };
  if (template.kind === "branch") {
    const paths = template.paths ?? [{ label: labels.branchYes }, { label: labels.branchNo }];
    step.paths = paths.map((path): FlowPath => ({
      id: path.id ?? flowUid("path"),
      label: path.label,
      steps: [],
    }));
  }
  return step;
}

/** 步骤的生效状态：所在路径被 skipped 时整步视为 skipped */
function flowStatusOf(
  status: FlowStatusMap | undefined,
  step: FlowStep,
  pathId: string | null,
): FlowStatus {
  if (!status) return "idle";
  if (pathId !== null && status[pathId] === "skipped") return "skipped";
  return status[step.id] ?? "idle";
}

interface FlowRunSummary {
  tone: "ok" | "bad" | "run";
  label: string;
  text: string;
}

/** 底部运行汇总；没有任何非 idle 状态时返回 null（显示操作提示） */
function flowSummary(
  entries: readonly FlowEntry[],
  status: FlowStatusMap | undefined,
  labels: FlowBuilderLabels,
): FlowRunSummary | null {
  if (!status) return null;
  const counts: Record<FlowStatus, number> = {
    idle: 0,
    running: 0,
    done: 0,
    failed: 0,
    skipped: 0,
  };
  let running: FlowStep | null = null;
  for (const entry of entries) {
    const value = flowStatusOf(status, entry.step, entry.location.pathId);
    counts[value] += 1;
    if (value === "running") running = entry.step;
  }
  if (running) return { tone: "run", label: labels.statusRunning, text: running.title };
  if (counts.failed > 0) {
    return {
      tone: "bad",
      label: labels.statusFailed,
      text: labels.summaryFailed(counts.failed, entries.length),
    };
  }
  if (counts.done > 0) {
    return { tone: "ok", label: labels.statusPassed, text: labels.summaryPassed(counts.done) };
  }
  return null;
}

const KIND_LABEL_KEYS = {
  trigger: "kindTrigger",
  action: "kindAction",
  agent: "kindAgent",
  branch: "kindBranch",
  wait: "kindWait",
} as const satisfies Record<FlowStepKind, keyof FlowBuilderLabels>;

/** 未运行时标签上的类别名 */
const flowKindLabel = (kind: FlowStepKind, labels: FlowBuilderLabels): string =>
  labels[KIND_LABEL_KEYS[kind]];

const STATUS_LABEL_KEYS = {
  running: "statusRunning",
  done: "statusPassed",
  failed: "statusFailed",
  skipped: "statusSkipped",
} as const satisfies Record<Exclude<FlowStatus, "idle">, keyof FlowBuilderLabels>;

/** 运行中状态标签的文案 */
const flowStatusLabel = (status: Exclude<FlowStatus, "idle">, labels: FlowBuilderLabels): string =>
  labels[STATUS_LABEL_KEYS[status]];
interface FlowHeadProps {
  name: ReactNode;
  count: number;
  running: boolean;
  runDisabled: boolean;
  showRun: boolean;
  labels: FlowBuilderLabels;
  onRun?: () => void;
  onStop?: () => void;
}

function FlowHead({
  name,
  count,
  running,
  runDisabled,
  showRun,
  labels,
  onRun,
  onStop,
}: FlowHeadProps) {
  return (
    <div data-slot="flow-builder-head" className={flowBuilderHead}>
      <div className={flowBuilderName}>
        <h2 className={flowBuilderTitle}>{name}</h2>
        <span className={flowBuilderCount}>{labels.stepCount(count)}</span>
      </div>
      {showRun && (
        <button
          type="button"
          className={cn(flowBuilderRun, running && flowBuilderStop)}
          disabled={runDisabled}
          onClick={() => (running ? onStop?.() : onRun?.())}
        >
          {running ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
          {running ? labels.stop : labels.run}
        </button>
      )}
    </div>
  );
}

interface FlowCanvasProps {
  canvasRef: RefObject<HTMLDivElement | null>;
  height: number;
  panning: boolean;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  children: React.ReactNode;
}

/** 画布：固定高度、双向滚动、软边遮罩、拖拽平移 */
function FlowCanvas(props: FlowCanvasProps) {
  const { canvasRef, height, panning, children, ...pan } = props;
  return (
    <div className={flowBuilderFrame}>
      <div
        ref={canvasRef}
        data-slot="flow-builder-canvas"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 双向滚动画布需要可用键盘聚焦并平移
        tabIndex={0}
        className={cn(flowBuilderCanvas, panning && "cursor-grabbing select-none")}
        style={{
          height,
          maskImage:
            "linear-gradient(transparent, currentColor 20px, currentColor calc(100% - 20px), transparent), linear-gradient(90deg, transparent, currentColor 16px, currentColor calc(100% - 16px), transparent)",
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
        onPointerDown={pan.onPointerDown}
        onPointerMove={pan.onPointerMove}
        onPointerUp={pan.onPointerUp}
        onPointerCancel={pan.onPointerCancel}
      >
        {children}
      </div>
    </div>
  );
}

interface FlowFootProps {
  summary: FlowRunSummary | null;
  error?: ReactNode;
  canUndo: boolean;
  labels: FlowBuilderLabels;
  onUndo: () => void;
}

function FlowFoot({ summary, error, canUndo, labels, onUndo }: FlowFootProps) {
  return (
    <div
      data-slot="flow-builder-foot"
      className={flowBuilderFoot}
      aria-live={error ? undefined : "polite"}
      aria-atomic={error ? undefined : "true"}
    >
      {error ? (
        <span role="alert" className={cn(flowBuilderFootText, "text-destructive")}>
          {error}
        </span>
      ) : summary ? (
        <>
          <span className={cn(flowBuilderPill, FLOW_SUMMARY_TONE[summary.tone])}>
            {summary.label}
          </span>
          <span className={flowBuilderFootText}>{summary.text}</span>
        </>
      ) : (
        <span className={flowBuilderFootText}>{labels.hint}</span>
      )}
      {canUndo && (
        <button type="button" className={flowBuilderUndo} onClick={onUndo}>
          <Undo2 aria-hidden="true" />
          {labels.undo}
        </button>
      )}
    </div>
  );
}
interface FlowStepCardProps {
  step: FlowStep;
  status: FlowStatus;
  selected: boolean;
  disabled: boolean;
  /** 已耗时（ms）；未运行为 undefined */
  elapsed?: number;
  statusId: string;
  labels: FlowBuilderLabels;
  onSelect: (id: string) => void;
  onRemove?: (id: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>, id: string) => void;
}

function StatusTag({
  step,
  status,
  id,
  labels,
}: {
  step: FlowStep;
  status: FlowStatus;
  id: string;
  labels: FlowBuilderLabels;
}) {
  if (status === "idle") {
    return (
      <span id={id} className={cn(flowBuilderTag, flowBuilderTagIdle)}>
        {flowKindLabel(step.kind, labels)}
      </span>
    );
  }
  const meta = FLOW_STATUS_META[status];
  return (
    <span id={id} data-tone={status} className={cn(flowBuilderTag, meta.tag)}>
      {status === "running" && <LoaderCircle aria-hidden="true" />}
      {status === "done" && <Check aria-hidden="true" />}
      {status === "failed" && <X aria-hidden="true" />}
      {flowStatusLabel(status, labels)}
    </span>
  );
}

function Meter({
  status,
  elapsed,
  labels,
}: Pick<FlowStepCardProps, "status" | "elapsed" | "labels">) {
  return (
    <span className={flowBuilderMeterRow} aria-hidden="true">
      <span className={flowBuilderMeter}>
        {status !== "idle" && (
          <i
            data-slot="flow-builder-fill"
            className={cn(flowBuilderMeterFill, FLOW_STATUS_META[status].meter)}
          />
        )}
      </span>
      <span className={flowBuilderNum}>
        {elapsed === undefined ? "–" : labels.elapsed(elapsed)}
      </span>
    </span>
  );
}

/** 图标块：触发器实底，其余白底描边，skipped 透明 */
function tileClass(kind: FlowStep["kind"], skipped: boolean) {
  if (kind === "trigger") return flowBuilderTile;
  return cn(flowBuilderTile, skipped ? flowBuilderTileSkipped : flowBuilderTileQuiet);
}

function CardFace(props: FlowStepCardProps) {
  const { step, status, elapsed, statusId, labels } = props;
  const icon = step.icon ?? (step.kind === "branch" ? "branch" : "flash");
  const skipped = status === "skipped";
  return (
    <span className={cn(flowBuilderFace, skipped && flowBuilderFaceSkipped)}>
      {status === "running" && (
        <span data-slot="flow-builder-glow" className={flowBuilderGlow} aria-hidden="true" />
      )}
      <span className={cn(flowBuilderTop, props.onRemove && "pe-7")}>
        <span className={tileClass(step.kind, skipped)}>
          {step.kind === "agent" ? <FlowMark /> : <FlowIcon icon={icon} />}
        </span>
        <span className={flowBuilderText}>
          <span className={flowBuilderStepTitle} dir="auto">
            {step.title}
          </span>
          {step.detail && (
            <span className={flowBuilderDetail} dir="auto">
              {step.detail}
            </span>
          )}
        </span>
        <StatusTag key={status} step={step} status={status} id={statusId} labels={labels} />
      </span>
      {step.note && (
        <span className={flowBuilderNote} dir="auto">
          {step.note}
          {status === "running" && (
            <span
              data-slot="flow-builder-note-shine"
              className={flowBuilderNoteShine}
              aria-hidden="true"
            />
          )}
        </span>
      )}
      <Meter status={status} elapsed={elapsed} labels={labels} />
    </span>
  );
}

function FlowStepCard(props: FlowStepCardProps) {
  const { step, status, selected, disabled, statusId, labels, onSelect, onRemove, onKeyDown } =
    props;
  return (
    <div
      data-slot="flow-builder-step"
      data-step={step.id}
      data-kind={step.kind}
      data-status={status}
      className={flowBuilderStep}
    >
      <button
        type="button"
        data-slot="flow-builder-card"
        className={cn(flowBuilderCard, "group")}
        disabled={disabled}
        aria-pressed={selected}
        aria-describedby={statusId}
        title={step.detail ? `${step.title} – ${step.detail}` : step.title}
        onClick={() => onSelect(step.id)}
        onKeyDown={(event) => onKeyDown(event, step.id)}
      >
        <CardFace {...props} />
      </button>
      {onRemove && (
        <button
          type="button"
          data-slot="flow-builder-delete"
          className={flowBuilderDelete}
          aria-label={labels.deleteStep(step.title)}
          title={labels.deleteHint}
          onClick={() => onRemove(step.id)}
        >
          <Trash2 aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
interface FlowTreeContext {
  status?: FlowStatusMap;
  selectedId: string | null;
  elapsed: Record<string, number>;
  running: boolean;
  /** 禁用时卡片不可选中 */
  disabled: boolean;
  templates: readonly FlowTemplate[];
  labels: FlowBuilderLabels;
  statusId: (id: string) => string;
  onSelect: (id: string) => void;
  onRemove?: (id: string) => void;
  onStepKeyDown: (event: KeyboardEvent<HTMLButtonElement>, id: string) => void;
  /** 在某个位置打开「+」菜单选择模板；只读时省略，不渲染「+」 */
  onInsert?: (pathId: string | null, index: number, template: FlowTemplate) => void;
}

/** 某个位置的插入回调；只读或没有模板时返回 undefined */
function insertAt(ctx: FlowTreeContext, pathId: string | null, index: number) {
  const { onInsert } = ctx;
  if (!onInsert || ctx.templates.length === 0) return undefined;
  return (template: FlowTemplate) => onInsert(pathId, index, template);
}

/** 入线色调：skipped 灰、前一步未运行浅色、已经过点亮 */
function linkTone(status: FlowStatus, previousStatus: FlowStatus): "idle" | "lit" | "skipped" {
  if (status === "skipped") return "skipped";
  return previousStatus === "idle" ? "idle" : "lit";
}

interface SequenceProps {
  steps: readonly FlowStep[];
  pathId: string | null;
  ctx: FlowTreeContext;
  leadLabel: string;
}

/** 一个步骤项：入线 + 卡片，branch 再跟一个分叉 */
function StepItem(props: SequenceProps & { step: FlowStep; index: number }) {
  const { step, index, steps, pathId, ctx, leadLabel } = props;
  const status = flowStatusOf(ctx.status, step, pathId);
  const previous = steps[index - 1];
  const previousStatus = previous ? flowStatusOf(ctx.status, previous, pathId) : "idle";
  const label = previous ? ctx.labels.addAfter(previous.title) : leadLabel;
  return (
    <>
      <div
        className={flowBuilderItem}
        style={
          {
            "--flow-delay": `calc(var(--ui-duration-instant) * ${Math.min(index, 3)})`,
          } as React.CSSProperties
        }
      >
        {(previous || pathId !== null) && (
          <FlowLink
            tone={linkTone(status, previousStatus)}
            running={status === "running"}
            locked={ctx.running}
            label={label}
            templates={ctx.templates}
            onPick={insertAt(ctx, pathId, index)}
            position={previous ? "between" : "lead"}
          />
        )}
        <FlowStepCard
          step={step}
          status={status}
          selected={ctx.selectedId === step.id}
          disabled={ctx.disabled}
          elapsed={ctx.elapsed[step.id]}
          statusId={ctx.statusId(step.id)}
          labels={ctx.labels}
          onSelect={ctx.onSelect}
          onRemove={ctx.selectedId === step.id ? ctx.onRemove : undefined}
          onKeyDown={ctx.onStepKeyDown}
        />
      </div>
      {step.kind === "branch" && step.paths && step.paths.length > 0 && (
        <Fork step={step} ctx={ctx} />
      )}
    </>
  );
}

/** 一条序列（主序列或路径内）：步骤之间画线，末尾也留一个「+」 */
function Sequence({ steps, pathId, ctx, leadLabel }: SequenceProps) {
  const last = steps[steps.length - 1];
  return (
    <>
      {steps.map((step, index) => (
        <StepItem
          key={step.id}
          step={step}
          index={index}
          steps={steps}
          pathId={pathId}
          ctx={ctx}
          leadLabel={leadLabel}
        />
      ))}
      {!last?.paths?.length && (
        <FlowLink
          tone="idle"
          running={false}
          locked={ctx.running}
          label={last ? ctx.labels.addAfter(last.title) : leadLabel}
          templates={ctx.templates}
          onPick={insertAt(ctx, pathId, steps.length)}
          position={last ? "tail" : "empty"}
        />
      )}
    </>
  );
}

/** 分叉：竖干 + 横线 + 每条路径的肘形与命名胶囊 */
function Fork({ step, ctx }: { step: FlowStep; ctx: FlowTreeContext }) {
  const paths = step.paths ?? [];
  const stemTone =
    flowStatusOf(ctx.status, step, null) === "idle" ? flowBuilderLineIdle : flowBuilderLineLit;
  return (
    <div data-slot="flow-builder-fork" className={flowBuilderFork}>
      <span className={cn(flowBuilderStem, stemTone)} aria-hidden="true" />
      <i className={flowBuilderDot} aria-hidden="true" />
      <div className={flowBuilderLanes}>
        {paths.map((path, index) => {
          const skipped = ctx.status?.[path.id] === "skipped";
          const elbow =
            paths.length === 1
              ? flowBuilderElbowDown
              : index === 0
                ? cn(flowBuilderElbow, flowBuilderElbowFirst)
                : index === paths.length - 1
                  ? cn(flowBuilderElbow, flowBuilderElbowLast)
                  : cn(flowBuilderElbow, flowBuilderElbowMid);
          return (
            <div
              key={path.id}
              data-slot="flow-builder-lane"
              data-skipped={skipped ? "true" : undefined}
              className={cn(flowBuilderLane, skipped && flowBuilderLaneDim)}
            >
              <span className={elbow} aria-hidden="true" />
              <span
                className={cn(flowBuilderPath, skipped && flowBuilderPathSkipped)}
                title={path.label}
                dir="auto"
              >
                {path.label}
              </span>
              <Sequence
                steps={path.steps}
                pathId={path.id}
                ctx={ctx}
                leadLabel={ctx.labels.addAtPathStart(path.label)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 空态：有触发器模板且可编辑时为虚线卡片「Add a trigger」，否则只显示空态提示 */
function EmptyStart({
  triggers,
  labels,
  onPick,
}: {
  triggers: readonly FlowTemplate[];
  labels: FlowBuilderLabels;
  onPick?: (template: FlowTemplate) => void;
}) {
  if (!onPick || triggers.length === 0) {
    return (
      <div data-slot="flow-builder-empty" className={cn(flowBuilderEmpty, flowBuilderDetail)}>
        {labels.empty}
      </div>
    );
  }
  return (
    <div data-slot="flow-builder-empty" className={flowBuilderEmpty}>
      <FlowTemplateMenu label={labels.addTrigger} templates={triggers} onPick={onPick}>
        <BaseMenu.Trigger
          data-slot="flow-builder-start"
          className={flowBuilderStart}
          // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- 可见文本在子元素中，构成可访问名称
          render={<button type="button" />}
        >
          <span className={flowBuilderStartTile}>
            <Plus aria-hidden="true" />
          </span>
          <span className={flowBuilderText}>
            <span className={flowBuilderStepTitle}>{labels.addTrigger}</span>
            <span className={flowBuilderDetail}>{labels.addTriggerDetail}</span>
          </span>
        </BaseMenu.Trigger>
      </FlowTemplateMenu>
    </div>
  );
}

function FlowTree({
  steps,
  triggers,
  ctx,
}: {
  steps: readonly FlowStep[];
  triggers: readonly FlowTemplate[];
  ctx: FlowTreeContext;
}) {
  const { onInsert } = ctx;
  return (
    <div data-slot="flow-builder-flow" className={flowBuilderFlow}>
      {steps.length === 0 ? (
        <EmptyStart
          triggers={triggers}
          labels={ctx.labels}
          onPick={onInsert && ((template) => onInsert(null, 0, template))}
        />
      ) : (
        <Sequence steps={steps} pathId={null} ctx={ctx} leadLabel={ctx.labels.addAtStart} />
      )}
    </div>
  );
}
/** 透传到根节点前剔除流程控制属性 */
function omitFlowProps(props: FlowBuilderProps) {
  const {
    name: _name,
    steps: _steps,
    defaultSteps: _defaultSteps,
    onStepsChange: _onStepsChange,
    templates: _templates,
    triggers: _triggers,
    status: _status,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelect: _onSelect,
    onRun: _onRun,
    onStop: _onStop,
    height: _height,
    readOnly: _readOnly,
    disabled: _disabled,
    error: _error,
    labels: _labels,
    className: _className,
    ...rootProps
  } = props;
  return rootProps;
}

export function FlowBuilder(props: FlowBuilderProps) {
  const { name, triggers = [], onRun, onStop, height = 420, error, className } = props;
  const control = useFlowController(props);
  const rootProps = omitFlowProps(props);
  return (
    <div
      ref={control.rootRef} // oxlint-disable-line react/refs -- 误报：传递 ref 对象本身而非读取 .current
      data-slot="flow-builder"
      data-disabled={props.disabled ? "true" : undefined}
      data-readonly={props.readOnly ? "true" : undefined}
      className={cn(flowBuilderRoot, className)}
      {...rootProps}
    >
      {/* oxlint-disable react/refs -- 误报：control 为普通对象，以下均为其布尔/数值字段而非 ref */}
      <FlowHead
        name={name ?? control.labels.untitled}
        count={control.count}
        running={control.running}
        runDisabled={control.runDisabled}
        showRun={control.showRun}
        labels={control.labels}
        onRun={onRun}
        onStop={onStop}
      />
      {/* oxlint-enable react/refs */}
      <FlowCanvas // oxlint-disable-line react/refs -- 误报：传递 ref 对象本身而非读取 .current
        canvasRef={control.canvasRef}
        height={height}
        {...control.pan}
      >
        <FlowTree steps={control.steps} triggers={triggers} ctx={control.ctx} />
      </FlowCanvas>
      <FlowFoot
        summary={control.summary}
        error={error}
        canUndo={control.canUndo}
        labels={control.labels}
        onUndo={control.onUndo}
      />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {control.message}
      </output>
      <style>{flowBuilderMotion}</style>
    </div>
  );
}
