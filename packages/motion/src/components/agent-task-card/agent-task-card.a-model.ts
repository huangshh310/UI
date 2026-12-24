import type {
  AgentTaskAgent,
  AgentTaskCardData,
  AgentTaskCardLabels,
  AgentTaskPriority,
  AgentTaskSubtask,
  ComputedTaskAgent,
  ComputedTaskNode,
  ComputedTaskSegment,
  ComputedTaskStub,
  TaskCardComputedModel,
  TaskCardDirectInputs,
} from "./agent-task-card.types.js";
import { ATC_AGENT_PALETTE, ATC_RAIL } from "./agent-task-card.variants.js";

export const DEFAULT_TASK_CARD_LABELS: AgentTaskCardLabels = {
  loading: "加载中",
  empty: "暂无智能体任务数据",
  error: "任务数据加载失败",
  retry: "重试",
  priorityLabel: "优先级",
  runtimeLabel: "运行时长",
  statusLabel: "状态",
  priorityUrgent: "紧急",
  priorityHigh: "高",
  priorityMedium: "中",
  priorityLow: "低",
  statusRunning: "执行中",
  statusDone: "已完成",
  statusPending: "等待中",
  expandLabel: "展开子任务进度",
  collapseLabel: "收起任务卡片",
  menuLabel: "更多操作",
  retryBadgeAria: (count, reason) =>
    reason ? `已重试 ${count} 次：${reason}` : `已重试 ${count} 次`,
  progressAria: (percent) => `任务完成进度 ${percent}%`,
  foldedAriaSummary: (title, percent, priorityText, metaText) =>
    `${title}，进度 ${percent}%，优先级${priorityText}，${metaText}。展开子任务进度`,
};

export const sanitizeSvgId = (rawId: string): string => rawId.replace(/[^a-zA-Z0-9_-]/g, "");

/** 生成左右对称的 3×3 像素点阵，确保未提供自定义徽标时各智能体具备可辨识图形 */
export const buildTaskPixelGrid = (id: string): readonly boolean[] => {
  let seed = 2166136261;
  const text = id || "agent";
  for (let i = 0; i < text.length; i += 1) {
    seed = Math.imul(seed ^ text.charCodeAt(i), 16777619);
  }
  const u = seed >>> 0;
  const cells = Array.from({ length: 9 }, () => false);
  for (let r = 0; r < 3; r += 1) {
    const outer = Boolean((u >>> (r * 2)) & 1);
    cells[r * 3] = outer;
    cells[r * 3 + 2] = outer;
    cells[r * 3 + 1] = Boolean((u >>> (r * 2 + 1)) & 1);
  }
  cells[4] = true;
  if (cells.filter(Boolean).length < 4) {
    cells[0] = cells[2] = cells[7] = true;
  }
  return cells;
};

const normalizeActivities = (activity: AgentTaskSubtask["activity"]): readonly string[] => {
  if (!activity) return [];
  if (typeof activity === "string") {
    const trimmed = activity.trim();
    return trimmed ? [trimmed] : [];
  }
  return activity.map((item) => item.trim()).filter(Boolean);
};

const extractRetryReason = (retry: AgentTaskSubtask["retry"]): string | undefined => {
  if (!retry) return undefined;
  const raw = typeof retry === "string" ? retry : retry.reason;
  const trimmed = raw?.trim();
  return trimmed || undefined;
};

const resolveRetryMeta = (subtask: AgentTaskSubtask) => {
  const retryObj = typeof subtask.retry === "object" ? subtask.retry : undefined;
  const retryReason = extractRetryReason(subtask.retry);
  const baseCount = subtask.retries ?? retryObj?.count ?? (subtask.retry ? 2 : 0);
  const hasRetry = baseCount >= 2 || Boolean(subtask.retry);
  return { hasRetry, retryCount: hasRetry ? Math.max(2, Math.floor(baseCount)) : 0, retryReason };
};

const buildComputedAgents = (
  agents: readonly AgentTaskAgent[],
  subtasks: readonly AgentTaskSubtask[],
): readonly ComputedTaskAgent[] => {
  const liveAgentIds = new Set<string>();
  for (const item of subtasks) {
    if (item.state !== "live") continue;
    const owner = item.agentId ?? item.agent;
    if (owner) liveAgentIds.add(owner);
  }
  return agents.map((agent, index) => ({
    id: agent.id,
    name: agent.name,
    color: agent.color ?? ATC_AGENT_PALETTE[index % ATC_AGENT_PALETTE.length]!,
    logo: agent.logo,
    isLive: liveAgentIds.has(agent.id),
  }));
};

const appendBranchEdge = (
  prev: ComputedTaskNode | undefined,
  curr: ComputedTaskNode,
  segments: ComputedTaskSegment[],
  stubs: ComputedTaskStub[],
): void => {
  if (!prev) {
    if (!curr.hasRetry) return;
    const startX = ATC_RAIL.baseX;
    const startY = 3;
    const midY = (startY + curr.cy) / 2;
    segments.push({
      id: `root->${curr.id}`,
      path: `M ${startX} ${startY} C ${startX} ${midY} ${curr.cx} ${midY} ${curr.cx} ${curr.cy}`,
      active: curr.state !== "todo",
    });
    stubs.push({
      id: `root-stub-${curr.id}`,
      x: startX,
      y1: startY,
      y2: startY + ATC_RAIL.stubDrop,
    });
    return;
  }
  const active = prev.state === "done" || curr.state !== "todo";
  if (curr.cx > prev.cx) {
    const midY = (prev.cy + curr.cy) / 2;
    segments.push({
      id: `${prev.id}->${curr.id}`,
      path: `M ${prev.cx} ${prev.cy} C ${prev.cx} ${midY} ${curr.cx} ${midY} ${curr.cx} ${curr.cy}`,
      active,
    });
    stubs.push({
      id: `${prev.id}-stub-${curr.id}`,
      x: prev.cx,
      y1: prev.cy,
      y2: prev.cy + ATC_RAIL.stubDrop,
    });
    return;
  }
  segments.push({
    id: `${prev.id}->${curr.id}`,
    path: `M ${prev.cx} ${prev.cy} L ${curr.cx} ${curr.cy}`,
    active,
  });
};

const buildBranchGeometry = (
  subtasks: readonly AgentTaskSubtask[],
  agentMap: ReadonlyMap<string, ComputedTaskAgent>,
) => {
  const nodes: ComputedTaskNode[] = [];
  const segments: ComputedTaskSegment[] = [];
  const stubs: ComputedTaskStub[] = [];
  let lane = 0;

  for (let i = 0; i < subtasks.length; i += 1) {
    const task = subtasks[i]!;
    const retry = resolveRetryMeta(task);
    const prev = nodes[i - 1];
    if (retry.hasRetry) lane += 1;
    const cx = ATC_RAIL.baseX + lane * ATC_RAIL.laneStep;
    const cy = i * ATC_RAIL.rowHeight + ATC_RAIL.rowHeight / 2;
    const ownerId = task.agentId ?? task.agent;
    const curr: ComputedTaskNode = {
      id: task.id,
      label: task.label,
      state: task.state,
      agent: ownerId ? agentMap.get(ownerId) : undefined,
      activities: normalizeActivities(task.activity),
      ...retry,
      cx,
      cy,
      lane,
    };
    nodes.push(curr);
    appendBranchEdge(prev, curr, segments, stubs);
  }

  const maxX = nodes.reduce<number>((acc, item) => Math.max(acc, item.cx), ATC_RAIL.baseX);
  const railHeight = Math.max(ATC_RAIL.rowHeight, subtasks.length * ATC_RAIL.rowHeight);
  return { nodes, segments, stubs, railWidth: maxX + 12, railHeight };
};

const computeProgressPercent = (
  explicit: number | undefined,
  subtasks: readonly AgentTaskSubtask[],
): number => {
  if (explicit !== undefined && Number.isFinite(explicit)) {
    return Math.max(0, Math.min(100, Math.round(explicit)));
  }
  if (subtasks.length === 0) return 0;
  let score = 0;
  for (const item of subtasks) {
    if (item.state === "done") score += 1;
    else if (item.state === "live") score += 0.35;
  }
  return Math.max(0, Math.min(100, Math.round((score / subtasks.length) * 100)));
};

export const getTaskPriorityText = (
  priority: AgentTaskPriority,
  labels: AgentTaskCardLabels,
): string => {
  const map: Record<AgentTaskPriority, string> = {
    urgent: labels.priorityUrgent,
    high: labels.priorityHigh,
    medium: labels.priorityMedium,
    low: labels.priorityLow,
  };
  return map[priority];
};

const resolveTaskMetaField = (
  data: AgentTaskCardData,
  labels: AgentTaskCardLabels,
  allDone: boolean,
  hasLive: boolean,
): { metaKind: "runtime" | "status"; metaValue: string } => {
  const runtime = data.runtime?.trim();
  if (runtime) return { metaKind: "runtime", metaValue: runtime };
  const explicit = data.status?.trim();
  if (explicit) return { metaKind: "status", metaValue: explicit };
  const fallback = allDone
    ? labels.statusDone
    : hasLive
      ? labels.statusRunning
      : labels.statusPending;
  return { metaKind: "status", metaValue: fallback };
};

export const computeTaskCardModel = (
  data: AgentTaskCardData,
  labels: AgentTaskCardLabels,
): TaskCardComputedModel => {
  const agents = buildComputedAgents(data.agents, data.subtasks);
  const agentMap = new Map(agents.map((a) => [a.id, a]));
  const geometry = buildBranchGeometry(data.subtasks, agentMap);
  const hasLive = data.subtasks.some((item) => item.state === "live");
  const allDone = data.subtasks.length > 0 && data.subtasks.every((item) => item.state === "done");
  const percent = computeProgressPercent(data.progress, data.subtasks);
  const meta = resolveTaskMetaField(data, labels, allDone, hasLive);
  return {
    agents,
    ...geometry,
    percent,
    hasLive,
    allDone,
    accentColor: data.color ?? ATC_RAIL.liveColor,
    priority: data.priority ?? "medium",
    ...meta,
  };
};

export const resolveTaskCardData = (
  direct: TaskCardDirectInputs,
  adapted: AgentTaskCardData | undefined,
): AgentTaskCardData | undefined => {
  const merged: Partial<AgentTaskCardData> = { ...adapted };
  for (const [key, value] of Object.entries(direct)) {
    if (value !== undefined) (merged as Record<string, unknown>)[key] = value;
  }
  if (!merged.subtasks?.length) return undefined;
  return {
    ...merged,
    title: merged.title ?? "",
    priority: merged.priority ?? "medium",
    agents: merged.agents ?? [],
    subtasks: merged.subtasks,
  };
};
