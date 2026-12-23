/**
 * AgentsDirectoryScreen 纯函数像素徽标确定性生成、筛选、新建映射与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentDirectoryCreatePayload,
  AgentDirectoryItem,
  AgentDirectoryRunStatus,
  AgentDirectoryStatus,
  AgentDirectoryStatusFilter,
  AgentsDirectoryData,
  AgentsDirectoryLabels,
  AgentsDirectoryScreenBaseProps,
} from "./agents-directory-screen.types.js";
import { AGENT_AVATAR_TONE_CLASSES } from "./agents-directory-screen.variants.js";

export const DIRECTORY_STATUS_ORDER: readonly AgentDirectoryStatus[] = [
  "active",
  "idle",
  "paused",
  "degraded",
];

const PIXEL_MARK_PALETTE: readonly string[] = [
  "var(--ui-primary)",
  "var(--ui-signal)",
  "var(--ui-success)",
  "var(--ui-warning)",
  "var(--ui-info)",
  "var(--ui-trail)",
];

export const DEFAULT_AGENTS_DIRECTORY_LABELS: AgentsDirectoryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  gridRegionLabel: "团队智能体目录网格",
  drawerRegionLabel: "智能体详情与运行配置抽屉",
  totalAgentsSummary: (count) => `共 ${count} 个智能体`,
  activeAgentsSummary: (count) => `${count} 个运行中`,
  createButtonLabel: "新建智能体",
  searchAriaLabel: "搜索智能体名称或职责",
  searchPlaceholder: "按名称、职责或模型搜索…",
  filterLegend: "按运行状态筛选智能体",
  filterAll: "全部",
  statusActive: "运行中",
  statusIdle: "待命",
  statusPaused: "已暂停",
  statusDegraded: "异常降级",
  runStatusCompleted: "已完成",
  runStatusRunning: "运行中",
  runStatusFailed: "失败",
  runsCountLabel: (count) => `${count} 次运行`,
  emptyFilterHint: "当前筛选条件下未找到匹配的智能体",
  drawerHeading: "智能体详情与配置",
  closeDrawerAriaLabel: "关闭智能体详情抽屉",
  successRateLabel: "成功率",
  totalRunsLabel: "累计运行",
  lastActiveLabel: "最近活跃",
  recentRunsHeading: "近期运行记录",
  emptyRunsHint: "暂无近期运行记录",
  configHeading: "运行配置",
  modelLabel: "推理模型",
  temperatureLabel: "采样温度",
  maxTokensLabel: "上下文上限",
  timeoutLabel: "单步超时",
  toolsLabel: "挂载工具",
  promptExcerptLabel: "系统提示摘要",
  createDialogTitle: "新建团队智能体",
  createDialogDescription: "输入智能体名称将实时生成确定性 SVG 像素徽标并配置默认运行参数。",
  createPreviewHeading: "实时像素徽标预览",
  createPreviewEmptyName: "未命名智能体",
  createPreviewDefaultRole: "通用协作与编排",
  createNameLabel: "智能体名称",
  createNamePlaceholder: "例如：发布守护智能体",
  createNameError: "请输入智能体名称后再提交",
  createRoleLabel: "核心职责",
  createRolePlaceholder: "例如：灰度指标巡检与发布门禁复核",
  createDescriptionLabel: "职责描述",
  createDescriptionPlaceholder: "简述该智能体的工作范围、输入边界与协作方式…",
  createModelLabel: "默认推理模型",
  createTemperatureLabel: "采样温度",
  createToolsLegend: "选择默认挂载工具",
  cancelAction: "取消",
  submitCreateAction: "创建智能体",
  justCreatedTime: "刚刚",
  gridViewAriaLabel: "卡片网格视图",
  listViewAriaLabel: "列表视图",
  viewModeLegend: "切换目录展示视图",
};

export interface AgentPixelCell {
  row: number;
  col: number;
  tone: "primary" | "accent" | "off";
}

export interface AgentPixelMarkSpec {
  cells: readonly AgentPixelCell[];
  fillToken: string;
  accentToken: string;
  emptyToken: string;
  patternKey: string;
  seedHex: string;
}

const hashAgentName = (seed: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 2246822507);
  hash ^= hash >>> 13;
  return hash >>> 0;
};

export const resolveAgentAvatarInitial = (name: string): string => {
  const trimmed = name.trim();
  return trimmed ? trimmed.slice(0, 1).toUpperCase() : "A";
};

export const resolveAgentAvatarToneClass = (name: string): string => {
  const idx =
    hashAgentName(name.trim().toLowerCase() || "agent") % AGENT_AVATAR_TONE_CLASSES.length;
  return (
    AGENT_AVATAR_TONE_CLASSES[idx] ?? AGENT_AVATAR_TONE_CLASSES[0] ?? "bg-secondary text-foreground"
  );
};

const resolveCellTone = (
  bitOn: boolean,
  accentOn: boolean,
  isCenterAnchor: boolean,
): AgentPixelCell["tone"] => {
  if (!bitOn && !isCenterAnchor) return "off";
  return accentOn && !isCenterAnchor ? "accent" : "primary";
};

const buildPlaceholderPixelMark = (): AgentPixelMarkSpec => {
  const cells: AgentPixelCell[] = [];
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      cells.push({ row, col, tone: row === 2 || col === 2 ? "primary" : "off" });
    }
  }
  return {
    cells,
    fillToken: "var(--ui-muted-foreground)",
    accentToken: "var(--ui-foreground)",
    emptyToken: "var(--ui-muted)",
    patternKey: "0010000100111110010000100",
    seedHex: "PX-0000",
  };
};

const toneToChar = (tone: AgentPixelCell["tone"]): string =>
  tone === "off" ? "0" : tone === "accent" ? "2" : "1";

const buildHashedPixelCells = (
  h1: number,
  h2: number,
): { cells: readonly AgentPixelCell[]; patternKey: string } => {
  const cells: AgentPixelCell[] = [];
  let patternKey = "";
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const mirrorCol = col <= 2 ? col : 4 - col;
      const bitIndex = row * 3 + mirrorCol;
      const bitOn = ((h1 >>> (bitIndex % 31)) & 1) === 1;
      const accentOn = ((h2 >>> ((bitIndex + 5) % 31)) & 3) === 0;
      const tone = resolveCellTone(bitOn, accentOn, row === 2 && col === 2);
      cells.push({ row, col, tone });
      patternKey += toneToChar(tone);
    }
  }
  return { cells, patternKey };
};

export const buildAgentPixelMark = (name: string): AgentPixelMarkSpec => {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return buildPlaceholderPixelMark();
  const h1 = hashAgentName(normalized);
  const h2 = hashAgentName(`${normalized}#mark`);
  const fillToken = PIXEL_MARK_PALETTE[h1 % PIXEL_MARK_PALETTE.length] ?? "var(--ui-primary)";
  const { cells, patternKey } = buildHashedPixelCells(h1, h2);
  const seedHex = `PX-${(h1 & 0xffff).toString(16).toUpperCase().padStart(4, "0")}`;
  return {
    cells,
    fillToken,
    accentToken: "var(--ui-foreground)",
    emptyToken: "var(--ui-muted)",
    patternKey,
    seedHex,
  };
};

export const formatDirectoryNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const isAgentsDirectoryDataEmpty = (data?: AgentsDirectoryData): boolean =>
  !data || data.agents.length === 0;

export const getDirectoryStatusLabel = (
  status: AgentDirectoryStatus,
  labels: AgentsDirectoryLabels,
): string => {
  const map: Record<AgentDirectoryStatus, string> = {
    active: labels.statusActive,
    idle: labels.statusIdle,
    paused: labels.statusPaused,
    degraded: labels.statusDegraded,
  };
  return map[status];
};

export const getDirectoryRunStatusLabel = (
  status: AgentDirectoryRunStatus,
  labels: AgentsDirectoryLabels,
): string => {
  const map: Record<AgentDirectoryRunStatus, string> = {
    completed: labels.runStatusCompleted,
    running: labels.runStatusRunning,
    failed: labels.runStatusFailed,
  };
  return map[status];
};

export const filterDirectoryAgents = (
  agents: readonly AgentDirectoryItem[],
  statusFilter: AgentDirectoryStatusFilter,
  query: string,
): readonly AgentDirectoryItem[] => {
  const needle = query.trim().toLowerCase();
  return agents.filter((agent) => {
    if (statusFilter !== "all" && agent.status !== statusFilter) return false;
    if (!needle) return true;
    return `${agent.name} ${agent.role} ${agent.description} ${agent.model}`
      .toLowerCase()
      .includes(needle);
  });
};

export const createDirectoryItemFromPayload = (
  payload: AgentDirectoryCreatePayload,
  index: number,
  labels: AgentsDirectoryLabels,
): AgentDirectoryItem => ({
  id: `agent-new-${index + 1}`,
  name: payload.name,
  role: payload.role || labels.createPreviewDefaultRole,
  description: payload.description || payload.role || labels.createPreviewDefaultRole,
  status: "active",
  model: payload.model,
  totalRuns: 0,
  lastActiveAt: labels.justCreatedTime,
  config: {
    temperature: payload.temperature,
    maxTokens: 16384,
    timeoutSec: 45,
    tools: payload.tools,
  },
  recentRuns: [],
});

export const useDirectoryControlledState = <T>(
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

const DIRECTORY_OWN_PROP_KEYS = new Set(
  "data adapter status error onRetry loadingState emptyState errorState shell shellData selectedAgentId defaultSelectedAgentId onSelectAgent statusFilter defaultStatusFilter onStatusFilterChange searchQuery defaultSearchQuery onSearchQueryChange viewMode defaultViewMode onViewModeChange createOpen defaultCreateOpen onCreateOpenChange onCreateAgent formatValue labels className style".split(
    " ",
  ),
);

export const stripAgentsDirectoryProps = (
  props: AgentsDirectoryScreenBaseProps & { data?: unknown; adapter?: unknown },
) => Object.fromEntries(Object.entries(props).filter(([key]) => !DIRECTORY_OWN_PROP_KEYS.has(key)));
