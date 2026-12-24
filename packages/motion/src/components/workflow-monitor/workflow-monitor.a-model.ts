import type {
  MonitorControlMode,
  MonitorPageRun,
  MonitorPhaseKind,
  WorkflowMonitorLabels,
} from "./workflow-monitor.types.js";

export const WM_PIXEL_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 1, 1];

export const DEFAULT_WORKFLOW_MONITOR_LABELS: WorkflowMonitorLabels = {
  loading: "正在加载工作流监控视口…",
  empty: "暂无运行中的页面记录",
  error: "工作流监控数据加载失败",
  retry: "重试",
  regionLabel: "工作流运行监控",
  statusWorking: "工作中",
  statusYou: "已由你接管",
  statusDone: "已完成",
  takeOver: "接管控制",
  handBack: "交还智能体",
  needsYou: "需你处理",
  agentSpanLabel: "智能体",
  youSpanLabel: "人工接管",
  prevRangeLabel: "上一时间段",
  nextRangeLabel: "下一时间段",
  phaseLabels: {
    open: "打开",
    agent: "智能体",
    click: "点击",
    type: "输入",
    lookup: "检索",
    wait: "等待",
    you: "人工接管",
  },
};

const padTwo = (n: number): string => String(n).padStart(2, "0");

export const formatWmClock = (ms: number): string => {
  const d = new Date(ms);
  return `${padTwo(d.getUTCHours())}:${padTwo(d.getUTCMinutes())}:${padTwo(d.getUTCSeconds())}`;
};

export const formatWmSec = (ms: number): string => {
  const sec = Math.max(0, Math.round(ms / 1000));
  return `${sec}s`;
};

export const wmPercent = (ts: number, from: number, to: number): number => {
  const span = Math.max(1, to - from);
  return Math.min(100, Math.max(0, ((ts - from) / span) * 100));
};

export const buildWmTicks = (from: number, to: number, count = 7): number[] => {
  const span = Math.max(1, to - from);
  const step = span / Math.max(1, count - 1);
  return Array.from({ length: count }, (_, idx) => Math.round(from + idx * step));
};

export const collectUsedPhaseKinds = (
  runs: readonly MonitorPageRun[],
  control: MonitorControlMode,
): MonitorPhaseKind[] => {
  const order: readonly MonitorPhaseKind[] = [
    "open",
    "agent",
    "click",
    "type",
    "lookup",
    "wait",
    "you",
  ];
  const present = new Set<MonitorPhaseKind>();
  for (const run of runs) {
    for (const ph of run.phases) present.add(ph.kind);
  }
  if (control === "you") present.add("you");
  return order.filter((k) => present.has(k));
};
