import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  HandoffSwimlanesLabels,
  SwimLaneKind,
  SwimLaneTone,
  SwimRunStatus,
  SwimTaskStatus,
  SwimlanesSurface,
} from "./handoff-swimlanes.types.js";

export interface SwimView {
  labels: HandoffSwimlanesLabels;
  formatValue: (value: number) => string;
}

const defaultSwimFormatter = new Intl.NumberFormat();

export function formatSwimCount(value: number): string {
  return defaultSwimFormatter.format(value);
}

export const DEFAULT_HANDOFF_SWIMLANES_LABELS: HandoffSwimlanesLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "交接泳道",
  runStatus: {
    idle: "待开始",
    running: "运行中",
    waiting: "等待审批",
    done: "已完成",
    failed: "已失败",
  },
  taskStatus: {
    queued: "排队中",
    active: "运行中",
    waiting: "等待审批",
    done: "已完成",
    failed: "已失败",
    skipped: "已跳过",
  },
  laneKind: {
    person: "成员",
    agent: "智能体",
    tool: "工具",
  },
  taskKind: {
    task: "任务",
    gate: "审批",
    start: "起点",
    end: "终点",
  },
  progress: (done, total) => `${done} / ${total}`,
  announceStatus: (statusLabel, done, total) => `${statusLabel}，已完成 ${done} / ${total}`,
  from: "来自",
  to: "移交",
  approve: "批准",
  reject: "拒绝",
  closeTaskCard: "关闭详情",
  closeLaneCard: "关闭泳道详情",
  laneActive: "活跃",
  laneIdle: "空闲",
  statTasks: "任务数",
  statDone: "已完成",
  statHandedIn: "转入交接",
  statHandedOut: "转出交接",
};

export const swimToneStyles: Record<
  SwimLaneTone,
  {
    fill: string;
    text: string;
    activeCard: string;
    doneCard: string;
    strokeVar: string;
  }
> = {
  ink: {
    fill: "fill-foreground",
    text: "text-foreground",
    activeCard: "bg-muted/80 ring-foreground/40 text-foreground",
    doneCard: "bg-card ring-border text-foreground",
    strokeVar: "var(--ui-foreground)",
  },
  blue: {
    fill: "fill-trail-strong",
    text: "text-trail-strong",
    activeCard: "bg-trail/12 ring-trail/55 text-foreground",
    doneCard: "bg-trail/6 ring-trail/22 text-foreground",
    strokeVar: "var(--ui-trail)",
  },
  violet: {
    fill: "fill-info",
    text: "text-info",
    activeCard: "bg-context-file/14 ring-context-file/55 text-foreground",
    doneCard: "bg-context-file/7 ring-context-file/22 text-foreground",
    strokeVar: "var(--ui-context-file)",
  },
  teal: {
    fill: "fill-context-tool",
    text: "text-context-tool",
    activeCard: "bg-context-tool/14 ring-context-tool/55 text-foreground",
    doneCard: "bg-context-tool/7 ring-context-tool/22 text-foreground",
    strokeVar: "var(--ui-context-tool)",
  },
  green: {
    fill: "fill-success",
    text: "text-success",
    activeCard: "bg-kept/14 ring-kept/55 text-foreground",
    doneCard: "bg-kept/7 ring-kept/22 text-foreground",
    strokeVar: "var(--ui-kept)",
  },
  orange: {
    fill: "fill-commit-fix",
    text: "text-commit-fix",
    activeCard: "bg-conflict/14 ring-conflict/55 text-foreground",
    doneCard: "bg-conflict/7 ring-conflict/24 text-foreground",
    strokeVar: "var(--ui-conflict)",
  },
  rose: {
    fill: "fill-commit-release",
    text: "text-commit-release",
    activeCard: "bg-context-user/14 ring-context-user/55 text-foreground",
    doneCard: "bg-context-user/7 ring-context-user/22 text-foreground",
    strokeVar: "var(--ui-context-user)",
  },
};

export const swimRunStatusStyle: Record<
  SwimRunStatus,
  { label: string; cls: string; dot?: boolean }
> = {
  idle: { label: "待开始", cls: "bg-muted text-muted-foreground ring-border" },
  running: { label: "运行中", cls: "bg-trail/14 text-trail-strong ring-trail/28", dot: true },
  waiting: { label: "等待审批", cls: "bg-context-tools/18 text-warning ring-context-tools/32" },
  done: { label: "已完成", cls: "bg-kept/16 text-success ring-kept/30" },
  failed: { label: "已失败", cls: "bg-destructive/14 text-destructive ring-destructive/28" },
};

export const swimTaskStatusStyle: Record<SwimTaskStatus, { label: string; cls: string }> = {
  queued: { label: "排队中", cls: "bg-muted text-muted-foreground ring-border" },
  active: { label: "运行中", cls: "bg-trail/14 text-trail-strong ring-trail/28" },
  waiting: { label: "等待审批", cls: "bg-context-tools/18 text-warning ring-context-tools/32" },
  done: { label: "已完成", cls: "bg-kept/16 text-success ring-kept/30" },
  failed: { label: "已失败", cls: "bg-destructive/14 text-destructive ring-destructive/28" },
  skipped: { label: "已跳过", cls: "bg-muted text-muted-foreground ring-border" },
};

export const swimLaneKindLabel: Record<SwimLaneKind, string> = {
  person: "成员",
  agent: "智能体",
  tool: "工具",
};

export const swimSurfaceStyles: Record<
  SwimlanesSurface,
  {
    shell: string;
    badgeRadius: string;
    nodeRadius: string;
    approveBtn: string;
    rejectBtn: string;
  }
> = {
  clean: {
    shell:
      "relative box-border mx-auto flex w-full min-w-0 flex-col rounded-2xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border",
    badgeRadius: "rounded-md",
    nodeRadius: "rounded-lg",
    approveBtn:
      "m-0 inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-card-foreground px-3 font-sans text-[12px] font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-foreground dark:text-background",
    rejectBtn:
      "m-0 inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-card px-3 font-sans text-[12px] font-medium text-card-foreground shadow-2xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  },
  classic: {
    shell:
      "relative box-border mx-auto flex w-full min-w-0 flex-col rounded-2xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-input/45 [&_*]:box-border",
    badgeRadius: "rounded-full",
    nodeRadius: "rounded-xl",
    approveBtn:
      "m-0 inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-card-foreground px-3.5 font-sans text-[12px] font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-foreground dark:text-background",
    rejectBtn:
      "m-0 inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-muted px-3.5 font-sans text-[12px] font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  },
};

export const swimlanesMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-swim-flow {
    from { stroke-dashoffset: 36; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes matt-swim-shimmer {
    0% { transform: translateX(-140%) skewX(-18deg); }
    100% { transform: translateX(260%) skewX(-18deg); }
  }
  @keyframes matt-swim-twinkle {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }
  @keyframes matt-swim-gate-pulse {
    0%, 100% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--ui-context-tools) 32%, transparent); }
    50% { box-shadow: 0 0 0 5px color-mix(in oklab, var(--ui-context-tools) 0%, transparent); }
  }
  [data-slot="swim-edge-flow"] {
    animation: matt-swim-flow 1.3s linear infinite;
  }
  [data-slot="swim-node-shimmer"] {
    animation: matt-swim-shimmer 2.2s ease-in-out infinite;
  }
  [data-slot="swim-pixel"][data-active="true"] {
    animation: matt-swim-twinkle 1.6s ease-in-out infinite;
  }
  [data-slot="swim-gate-diamond"][data-waiting="true"] {
    animation: matt-swim-gate-pulse 2s ease-in-out infinite;
  }
}`;
