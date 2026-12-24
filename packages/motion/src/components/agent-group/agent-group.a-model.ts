import type { ComponentProps } from "react";
import type {
  AgentGroupData,
  AgentGroupLabels,
  AgentGroupProps,
  AgentGroupSummaryParams,
  GroupAgent,
  GroupAgentState,
} from "./agent-group.types.js";

export const AGP_DEFAULT_MAX = 4;
export const AGP_MIN_MAX = 2;
export const AGP_MAX_MAX = 6;
export const AGP_SCROLL_THRESHOLD = 8;

const formatCollapsedSummary = (params: AgentGroupSummaryParams): string => {
  const segments = [`${params.title}：${params.leadName}统领 ${params.total} 名子智能体`];
  if (params.working > 0) segments.push(`${params.working} 名工作中`);
  if (params.done > 0) segments.push(`${params.done} 名已完成`);
  return `${segments.join("，")}。${params.expandAction}`;
};

export const DEFAULT_AGENT_GROUP_LABELS: AgentGroupLabels = {
  loading: "加载中",
  empty: "暂无智能体组数据",
  error: "智能体组加载失败",
  retry: "重试",
  collapseLabel: "收起智能体组",
  expandAction: "展开智能体组",
  leadSummary: (leadName, count) => `${leadName} 统领 ${count} 名子智能体`,
  workingBadge: (count) => `${count} 名工作中`,
  emptyAgents: (leadName) => `${leadName} 暂未分派子智能体`,
  stateQueued: "排队中",
  stateWorking: "工作中",
  stateDone: "已完成",
  collapsedAriaSummary: formatCollapsedSummary,
  messageDirectionLabel: (from, to) => `${from} 发送给 ${to}`,
};

export const clampVisibleMax = (max?: number): number => {
  if (typeof max !== "number" || !Number.isFinite(max)) return AGP_DEFAULT_MAX;
  const rounded = Math.trunc(max);
  return Math.min(AGP_MAX_MAX, Math.max(AGP_MIN_MAX, rounded));
};

export interface CollapsedStackResult {
  visible: readonly GroupAgent[];
  overflow: number;
  visibleIds: ReadonlySet<string>;
}

export const buildCollapsedStack = (
  lead: GroupAgent,
  agents: readonly GroupAgent[],
  max?: number,
): CollapsedStackResult => {
  const limit = clampVisibleMax(max);
  const all = [lead, ...agents];
  const visible = all.slice(0, limit);
  const overflow = Math.max(0, all.length - visible.length);
  const visibleIds = new Set(visible.map((item) => item.id));
  return { visible, overflow, visibleIds };
};

export interface AgentStateCounts {
  queued: number;
  working: number;
  done: number;
}

export const resolveAgentState = (state?: GroupAgentState): GroupAgentState => state ?? "queued";

export const countAgentStates = (agents: readonly GroupAgent[]): AgentStateCounts => {
  let queued = 0;
  let working = 0;
  let done = 0;
  for (const agent of agents) {
    const current = resolveAgentState(agent.state);
    if (current === "working") working += 1;
    else if (current === "done") done += 1;
    else queued += 1;
  }
  return { queued, working, done };
};

export const resolveStateLabel = (state: GroupAgentState, labels: AgentGroupLabels): string => {
  if (state === "working") return labels.stateWorking;
  if (state === "done") return labels.stateDone;
  return labels.stateQueued;
};

export const resolveGroupMember = (
  ref: string,
  lead: GroupAgent,
  agents: readonly GroupAgent[],
): GroupAgent => {
  const pool = [lead, ...agents];
  const byId = pool.find((item) => item.id === ref);
  if (byId) return byId;
  const byName = pool.find((item) => item.name === ref);
  if (byName) return byName;
  return { id: ref, name: ref };
};

const hashSeed = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

/** 按 id 生成左右对称的 3×3 像素点阵，确保无自定义图标时辨识度稳定 */
export const buildAgentPixelGrid = (id: string): readonly boolean[] => {
  const seed = hashSeed(id || "agent");
  const cells = Array.from({ length: 9 }, () => false);

  for (let row = 0; row < 3; row += 1) {
    const outerOn = Boolean((seed >>> (row * 2)) & 1);
    const centerOn = Boolean((seed >>> (row * 2 + 1)) & 1);
    cells[row * 3] = outerOn;
    cells[row * 3 + 2] = outerOn;
    cells[row * 3 + 1] = centerOn;
  }

  cells[4] = true;
  const lit = cells.filter(Boolean).length;
  if (lit < 4) {
    cells[0] = true;
    cells[2] = true;
    cells[7] = true;
  }
  return cells;
};

export interface GroupDirectInputs {
  title?: string;
  lead?: GroupAgent;
  agents?: readonly GroupAgent[];
  message?: AgentGroupData["message"];
}

export const buildCollapsedAria = (
  data: AgentGroupData,
  counts: AgentStateCounts,
  labels: AgentGroupLabels,
): string =>
  labels.collapsedAriaSummary({
    title: data.title,
    leadName: data.lead.name,
    total: data.agents.length,
    working: counts.working,
    done: counts.done,
    expandAction: labels.expandAction,
  });

export const resolveAgentGroupData = (
  direct: GroupDirectInputs,
  adapted: AgentGroupData | undefined,
): AgentGroupData | undefined => {
  const base = adapted ?? { title: "", agents: [] as readonly GroupAgent[] };
  const lead = direct.lead ?? adapted?.lead;
  if (!lead) return undefined;
  return {
    title: direct.title ?? (base.title || lead.name),
    lead,
    agents: direct.agents ?? base.agents,
    message: direct.message ?? adapted?.message,
  };
};

export const attachOpenCardEvents = (
  card: HTMLDivElement,
  isCloseTarget: (target: Node | null) => boolean,
  onFold: () => void,
): (() => void) => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    onFold();
  };
  const onClick = (event: MouseEvent) => {
    if (isCloseTarget(event.target as Node | null)) return;
    if (window.getSelection?.()?.toString()) return;
    onFold();
  };
  card.addEventListener("keydown", onKeyDown);
  card.addEventListener("click", onClick);
  return () => {
    card.removeEventListener("keydown", onKeyDown);
    card.removeEventListener("click", onClick);
  };
};

export const omitAgentGroupProps = (
  props: AgentGroupProps<unknown>,
): Omit<ComponentProps<"div">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    lead: _ld,
    agents: _ag,
    message: _m,
    max: _mx,
    open: _op,
    defaultOpen: _do,
    onOpenChange: _ooc,
    surface: _sf,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};
