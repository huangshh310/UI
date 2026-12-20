import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type RepoMapSurface = "clean" | "classic";
export type RepoMapAgentAction = "edit" | "read";
export type RepoMapWeightMode = "lines" | "churn" | "tokens";
export type RepoMapStatusFilter = "all" | "changed" | "active" | "conflict";

export interface RepoFileEdit {
  agent: string;
  added?: number;
  removed?: number;
  timestamp?: string;
}

export interface RepoFile {
  path: string;
  lines: number;
  tokens?: number;
  edits?: readonly RepoFileEdit[];
}

export interface RepoAgent {
  id: string;
  name: string;
  color?: string;
  file?: string;
  action?: RepoMapAgentAction;
  task?: string;
}

/** 组件数据模型：仓库文件与协作智能体列表 */
export interface RepoMapData {
  files: readonly RepoFile[];
  agents?: readonly RepoAgent[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface RepoMapLabels extends DataStateLabels {
  defaultTitle: string;
  agentsGroup: string;
  agentChip: (name: string, count: string) => string;
  conflictPill: (count: string) => string;
  changedSummary: (changed: string, total: string) => string;
  searchAriaLabel: string;
  searchPlaceholder: string;
  clearSearch: string;
  backToAll: (folder: string) => string;
  focusFolder: (folder: string) => string;
  statusFilterGroup: string;
  statusFilters: Record<RepoMapStatusFilter, string>;
  weightModeGroup: string;
  weightModes: Record<RepoMapWeightMode, string>;
  depthGroup: string;
  depthLevel: (level: number) => string;
  linesUnit: (count: string) => string;
  tokensUnit: (count: string) => string;
  conflictShort: string;
  conflictLong: string;
  editing: string;
  reading: string;
  liveEditing: (agent: string, file: string) => string;
  liveReading: (agent: string, file: string) => string;
  tileAriaConflict: (agents: string) => string;
  tileAriaEditing: (agent: string) => string;
  tileAriaReading: (agent: string) => string;
  tileAriaModifiedBy: (agent: string) => string;
  tileAriaModified: string;
  closeInspector: string;
}

export interface RepoMapBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  /** 仓库标题 */
  title?: ReactNode;
  /** 分支名称 */
  branch?: ReactNode;
  /** 视觉表面预设 */
  surface?: RepoMapSurface;
  /** 覆盖默认 Agent 调色板 */
  palette?: readonly string[];
  /** 覆盖数字格式化（行数、Token 数、变更统计等） */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<RepoMapLabels>;
  /** 受控选中的 Agent ID */
  selectedAgent?: string | null;
  /** 非受控初始选中的 Agent ID */
  defaultSelectedAgent?: string | null;
  /** Agent 筛选变化回调 */
  onSelectedAgentChange?: (agentId: string | null) => void;
  /** 点击文件图块回调 */
  onSelectFile?: (file: RepoFile) => void;
  /** 是否显示路径搜索框 */
  searchable?: boolean;
  /** 受控搜索关键词 */
  query?: string;
  /** 非受控初始搜索关键词 */
  defaultQuery?: string;
  /** 搜索关键词变化回调 */
  onQueryChange?: (query: string) => void;
  /** 是否显示状态筛选组 */
  filterable?: boolean;
  /** 受控状态筛选值 */
  statusFilter?: RepoMapStatusFilter;
  /** 非受控初始状态筛选值 */
  defaultStatusFilter?: RepoMapStatusFilter;
  /** 状态筛选变化回调 */
  onStatusFilterChange?: (filter: RepoMapStatusFilter) => void;
  /** 可选面积权重维度 */
  weightModes?: readonly RepoMapWeightMode[];
  /** 受控当前权重维度 */
  weightMode?: RepoMapWeightMode;
  /** 非受控初始权重维度 */
  defaultWeightMode?: RepoMapWeightMode;
  /** 权重维度变化回调 */
  onWeightModeChange?: (mode: RepoMapWeightMode) => void;
  /** 可选目录聚合深度 */
  depthOptions?: readonly number[];
  /** 受控目录聚合深度 */
  depth?: number;
  /** 非受控初始目录聚合深度 */
  defaultDepth?: number;
  /** 目录聚合深度变化回调 */
  onDepthChange?: (depth: number) => void;
  /** 是否支持点击目录标题下钻聚焦 */
  drillable?: boolean;
  /** 受控当前下钻目录 */
  drilledFolder?: string | null;
  /** 非受控初始下钻目录 */
  defaultDrilledFolder?: string | null;
  /** 下钻目录变化回调 */
  onDrilledFolderChange?: (folder: string | null) => void;
  /** 点击文件后是否展开底部检视条 */
  inspectable?: boolean;
}

export type RepoMapProps<TSource = RepoMapData> = RepoMapBaseProps &
  DataSourceProps<RepoMapData, TSource>;
