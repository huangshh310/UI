import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { LaneTask } from "../agent-lanes/index.js";
import type {
  MissionTimelineAgent,
  MissionTimelineData,
  MissionTimelineEvent,
  MissionTimelineFilter,
  MissionTimelineLabels,
} from "./mission-timeline.types.js";

export type MissionTimelineAction = "approve" | "reject" | "retry";

export interface MissionTimelineCounts {
  all: number;
  running: number;
  waiting: number;
  failed: number;
}

export interface RecapCounts {
  done: number;
  needs: number;
  failed: number;
}

export interface TimelineInboxItem {
  id: string;
  task: LaneTask;
  agent: MissionTimelineAgent;
  kind: "waiting" | "failed";
  title: string;
  description: string;
  waitingSince: number;
}

export interface FilteredTimelineView {
  agents: readonly MissionTimelineAgent[];
  tasks: readonly LaneTask[];
  events: readonly MissionTimelineEvent[];
}

export const DEFAULT_MISSION_TIMELINE_LABELS: MissionTimelineLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无任务时间轴数据",
  regionLabel: "任务时间轴",
  title: "任务时间轴",
  filterGroupLabel: "任务状态筛选",
  filterAll: "全部",
  filterRunning: "运行中",
  filterWaiting: "需你处理",
  filterFailed: "失败",
  recapTitle: "离开期间动态",
  recapSince: (time) => `自 ${time} 起`,
  recapDone: "已完成",
  recapNeeds: "需你处理",
  recapFailed: "失败",
  lanesTitle: "智能体泳道",
  lanesEmpty: "当前筛选下暂无智能体泳道",
  inboxTitle: "需你处理",
  inboxEmpty: "暂无待处理项",
  waitingFor: (duration) => `已等待 ${duration}`,
  waitingTag: "等待确认",
  failedTag: "执行失败",
  approve: "批准",
  reject: "拒绝",
  retryTask: "重试",
};

const pad2 = (value: number): string => String(value).padStart(2, "0");

export function formatClockHHMM(timestamp: number): string {
  const date = new Date(timestamp);
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function formatDurationBadge(ms: number): string {
  const safe = Math.max(0, ms);
  if (safe < 60_000) return `${Math.floor(safe / 1000)} 秒`;
  const totalMinutes = Math.floor(safe / 60_000);
  if (totalMinutes < 60) return `${totalMinutes} 分钟`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} 小时 ${mins} 分钟` : `${hours} 小时`;
}

export function formatWaitClock(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) return `${hours}:${pad2(mins)}:${pad2(secs)}`;
  return `${pad2(mins)}:${pad2(secs)}`;
}

export function resolveAgentStatus(
  agent: MissionTimelineAgent,
  tasks: readonly LaneTask[],
): "running" | "waiting" | "failed" | "done" {
  let hasFailed = false;
  let hasRunning = false;
  for (const task of tasks) {
    if (task.agentId !== agent.id) continue;
    if (task.status === "waiting") return "waiting";
    if (task.status === "failed") hasFailed = true;
    if (task.status === "running") hasRunning = true;
  }
  if (hasFailed) return "failed";
  if (hasRunning) return "running";
  return agent.status ?? "done";
}

export function computeTimelineCounts(
  data: MissionTimelineData | undefined,
): MissionTimelineCounts {
  if (!data) return { all: 0, running: 0, waiting: 0, failed: 0 };
  let running = 0;
  let waiting = 0;
  let failed = 0;
  for (const agent of data.agents) {
    const status = resolveAgentStatus(agent, data.tasks);
    if (status === "running") running += 1;
    if (status === "waiting") waiting += 1;
    if (status === "failed") {
      waiting += 1;
      failed += 1;
    }
  }
  return { all: data.agents.length, running, waiting, failed };
}

export function computeRecapCounts(events: readonly MissionTimelineEvent[]): RecapCounts {
  let done = 0;
  let needs = 0;
  let failed = 0;
  for (const event of events) {
    if (event.kind === "done") done += 1;
    else if (event.kind === "needs") needs += 1;
    else failed += 1;
  }
  return { done, needs, failed };
}

const matchesFilter = (
  status: "running" | "waiting" | "failed" | "done",
  filter: MissionTimelineFilter,
): boolean => {
  if (filter === "all") return true;
  if (filter === "running") return status === "running";
  if (filter === "failed") return status === "failed";
  return status === "waiting" || status === "failed";
};

export function filterTimelineData(
  data: MissionTimelineData | undefined,
  filter: MissionTimelineFilter,
): FilteredTimelineView {
  if (!data) return { agents: [], tasks: [], events: [] };
  if (filter === "all") {
    return { agents: data.agents, tasks: data.tasks, events: data.events };
  }
  const agents = data.agents.filter((agent) =>
    matchesFilter(resolveAgentStatus(agent, data.tasks), filter),
  );
  const agentIds = new Set(agents.map((a) => a.id));
  const tasks = data.tasks.filter((task) => agentIds.has(task.agentId));
  const events = data.events.filter((event) => (event.agent ? agentIds.has(event.agent) : false));
  return { agents, tasks, events };
}

const resolveInboxDescription = (task: LaneTask, agent: MissionTimelineAgent): string => {
  if (task.ask) return task.ask;
  if (agent.ask) return agent.ask;
  if (agent.detail) return agent.detail;
  if (typeof task.summary === "string") return task.summary;
  if (Array.isArray(task.summary) && task.summary.length > 0) return task.summary.join(" · ");
  return task.title;
};

export function buildInboxItems(
  agents: readonly MissionTimelineAgent[],
  tasks: readonly LaneTask[],
): TimelineInboxItem[] {
  const agentMap = new Map(agents.map((agent) => [agent.id, agent]));
  const items: TimelineInboxItem[] = [];
  for (const task of tasks) {
    if (task.status !== "waiting" && task.status !== "failed") continue;
    const agent = agentMap.get(task.agentId);
    if (!agent) continue;
    items.push({
      id: task.id,
      task,
      agent,
      kind: task.status,
      title: task.title,
      description: resolveInboxDescription(task, agent),
      waitingSince: agent.waitingSince ?? task.start,
    });
  }
  // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 目标环境，items 为本地新数组
  return items.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "waiting" ? -1 : 1;
    return a.waitingSince - b.waitingSince;
  });
}

const transitionTask = (task: LaneTask, action: MissionTimelineAction, now: number): LaneTask => {
  if (action === "reject") return { ...task, status: "failed", end: task.end ?? now };
  return { ...task, status: "running", end: undefined };
};

const transitionEvents = (
  events: readonly MissionTimelineEvent[],
  target: LaneTask,
  action: MissionTimelineAction,
): MissionTimelineEvent[] => {
  const nextKind: MissionTimelineEvent["kind"] = action === "reject" ? "failed" : "done";
  const byTaskIdx = events.findIndex((e) => e.taskId === target.id);
  let matchIdx = byTaskIdx;
  if (matchIdx === -1) {
    for (let i = events.length - 1; i >= 0; i -= 1) {
      const ev = events[i]!;
      if (ev.agent === target.agentId && (ev.kind === "needs" || ev.kind === "failed")) {
        matchIdx = i;
        break;
      }
    }
  }
  if (matchIdx === -1) return [...events];
  return events.map((ev, index) => (index === matchIdx ? { ...ev, kind: nextKind } : ev));
};

export function applyTimelineAction(
  data: MissionTimelineData,
  taskId: string,
  action: MissionTimelineAction,
  now: number,
): MissionTimelineData {
  const target = data.tasks.find((task) => task.id === taskId);
  if (!target) return data;
  const tasks = data.tasks.map((task) =>
    task.id === taskId ? transitionTask(task, action, now) : task,
  );
  const events = transitionEvents(data.events, target, action);
  const agents = data.agents.map((agent) => {
    if (agent.id !== target.agentId || !agent.status) return agent;
    return { ...agent, status: action === "reject" ? ("failed" as const) : ("running" as const) };
  });
  return { ...data, agents, tasks, events };
}
