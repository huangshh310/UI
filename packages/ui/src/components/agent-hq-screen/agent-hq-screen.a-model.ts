/**
 * AgentHqScreen 纯函数联动路径推导、指标统计与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentHqAgent,
  AgentHqAgentStatus,
  AgentHqDeliverable,
  AgentHqDeliverableStatus,
  AgentHqLogLevel,
  AgentHqProject,
  AgentHqScreenBaseProps,
  AgentHqScreenData,
  AgentHqScreenLabels,
} from "./agent-hq-screen.types.js";

export interface HqLinkageSnapshot {
  activeAgent: AgentHqAgent | null;
  linkedProjectIds: ReadonlySet<string>;
  linkedDeliverableIds: ReadonlySet<string>;
}

export const DEFAULT_AGENT_HQ_LABELS: AgentHqScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "智能体指挥中心",
  agentsColumnHeading: "运行中智能体",
  projectsColumnHeading: "关联项目",
  deliverablesColumnHeading: "近期产出与待签批交付",
  agentsRegionLabel: "运行中智能体列表",
  projectsRegionLabel: "关联项目矩阵",
  deliverablesRegionLabel: "近期产出与待签批交付列表",
  runningMetricLabel: "运行中智能体",
  projectsMetricLabel: "活跃项目",
  pendingSignOffMetricLabel: "待你签批",
  linkageIdleHint: "悬停或聚焦任意智能体卡片，查看其跨项目与交付产出的联动路径。",
  linkageActiveSummary: (agentName, projectCount, deliverableCount) =>
    `联动路径：${agentName} → ${projectCount} 个关联项目 → ${deliverableCount} 项产出`,
  linkedPathBadge: "已联动",
  activeRunsSummary: (count) => `${count} 项并发`,
  linkedCountsSummary: (projects, deliverables) => `${projects} 项目 · ${deliverables} 产出`,
  statusRunning: "运行中",
  statusIdle: "待命",
  statusNeedsReview: "待签批",
  statusPaused: "已暂停",
  deliverablePending: "等待签批",
  deliverableSignedOff: "已签批",
  deliverablePublished: "已发布",
  deliverableDraft: "草稿",
  signOffAction: "签批确认",
  signedOffLabel: "已签批确认",
  inspectAgentHint: "查看运行日志",
  drawerTitle: "智能体运行详情",
  closeDrawerLabel: "关闭智能体详情抽屉",
  drawerActivityHeading: "当前执行动态",
  drawerOutputsHeading: "关联产出与签批",
  drawerLogsHeading: "实时运行日志",
  drawerLinkedProjectsHeading: "关联项目",
  drawerEmptyLogs: "暂无运行日志记录。",
  drawerEmptyOutputs: "该智能体当前暂无产出记录。",
  emptyColumnHint: "暂无条目",
  logLevelInfo: "信息",
  logLevelWarn: "告警",
  logLevelSuccess: "完成",
};

export const formatHqNumber = (value: number, formatter?: (v: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isAgentHqDataEmpty = (data?: AgentHqScreenData): boolean => {
  if (!data) return true;
  return data.agents.length === 0 && data.projects.length === 0 && data.deliverables.length === 0;
};

export const resolveEffectiveDeliverableStatus = (
  deliverable: AgentHqDeliverable,
  signedOffIds: readonly string[],
): AgentHqDeliverableStatus =>
  deliverable.status === "pending_sign_off" && signedOffIds.includes(deliverable.id)
    ? "signed_off"
    : deliverable.status;

export const getHqAgentStatusLabel = (
  status: AgentHqAgentStatus,
  labels: AgentHqScreenLabels,
): string => {
  const map: Record<AgentHqAgentStatus, string> = {
    running: labels.statusRunning,
    idle: labels.statusIdle,
    needs_review: labels.statusNeedsReview,
    paused: labels.statusPaused,
  };
  return map[status];
};

export const getHqDeliverableStatusLabel = (
  status: AgentHqDeliverableStatus,
  labels: AgentHqScreenLabels,
): string => {
  const map: Record<AgentHqDeliverableStatus, string> = {
    pending_sign_off: labels.deliverablePending,
    signed_off: labels.deliverableSignedOff,
    published: labels.deliverablePublished,
    draft: labels.deliverableDraft,
  };
  return map[status];
};

export const getHqLogLevelLabel = (level: AgentHqLogLevel, labels: AgentHqScreenLabels): string => {
  const map: Record<AgentHqLogLevel, string> = {
    info: labels.logLevelInfo,
    warn: labels.logLevelWarn,
    success: labels.logLevelSuccess,
  };
  return map[level];
};

export const computeHqLinkage = (
  data: AgentHqScreenData,
  activeAgentId: string | null,
): HqLinkageSnapshot => {
  const activeAgent = activeAgentId
    ? (data.agents.find((item) => item.id === activeAgentId) ?? null)
    : null;
  if (!activeAgent) {
    return { activeAgent: null, linkedProjectIds: new Set(), linkedDeliverableIds: new Set() };
  }
  const linkedProjectIds = new Set<string>(activeAgent.projectIds);
  for (const project of data.projects) {
    if (project.agentIds.includes(activeAgent.id)) linkedProjectIds.add(project.id);
  }
  const linkedDeliverableIds = new Set<string>(activeAgent.deliverableIds);
  for (const item of data.deliverables) {
    if (item.agentId === activeAgent.id) linkedDeliverableIds.add(item.id);
  }
  return { activeAgent, linkedProjectIds, linkedDeliverableIds };
};

export const computeHqOverviewMetrics = (
  data: AgentHqScreenData,
  signedOffIds: readonly string[],
) => {
  let runningAgents = 0;
  for (const agent of data.agents) {
    if (agent.status === "running" || agent.status === "needs_review") runningAgents += 1;
  }
  let pendingSignOffs = 0;
  for (const item of data.deliverables) {
    if (resolveEffectiveDeliverableStatus(item, signedOffIds) === "pending_sign_off") {
      pendingSignOffs += 1;
    }
  }
  return {
    runningAgents,
    totalAgents: data.agents.length,
    projectCount: data.projects.length,
    pendingSignOffs,
  };
};

export const sortHqDeliverables = (
  deliverables: readonly AgentHqDeliverable[],
  signedOffIds: readonly string[],
): readonly AgentHqDeliverable[] => {
  const rank = (item: AgentHqDeliverable): number => {
    const status = resolveEffectiveDeliverableStatus(item, signedOffIds);
    if (status === "pending_sign_off") return 0;
    if (status === "signed_off") return 1;
    if (status === "published") return 2;
    return 3;
  };
  const sorted = [...deliverables];
  sorted.sort((a, b) => rank(a) - rank(b));
  return sorted;
};

export const collectAgentProjects = (
  agent: AgentHqAgent,
  projects: readonly AgentHqProject[],
): readonly AgentHqProject[] =>
  projects.filter(
    (project) => agent.projectIds.includes(project.id) || project.agentIds.includes(agent.id),
  );

export const collectAgentDeliverables = (
  agent: AgentHqAgent,
  deliverables: readonly AgentHqDeliverable[],
): readonly AgentHqDeliverable[] =>
  deliverables.filter(
    (item) => item.agentId === agent.id || agent.deliverableIds.includes(item.id),
  );

export const useHqControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripAgentHqProps = (
  props: AgentHqScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    selectedAgentId: _sai,
    defaultSelectedAgentId: _dsai,
    onSelectAgent: _osa,
    onSelectedAgentIdChange: _osaic,
    highlightedAgentId: _hai,
    defaultHighlightedAgentId: _dhai,
    onHighlightAgentChange: _ohac,
    signedOffIds: _soi,
    defaultSignedOffIds: _dsoi,
    onSignOff: _oso,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
