import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { RepoMapLabels } from "./repo-map.types.js";

const DEFAULT_INT_FORMATTER = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });

export const defaultFormatRepoNumber = (value: number): string =>
  DEFAULT_INT_FORMATTER.format(value);

export const DEFAULT_REPO_MAP_LABELS: RepoMapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "仓库代码地图",
  agentsGroup: "参与智能体",
  agentChip: (name, count) => `${name}，涉及 ${count} 个文件`,
  conflictPill: (count) => `${count} 处冲突`,
  changedSummary: (changed, total) => `${changed} / ${total} 个文件已变更`,
  searchAriaLabel: "搜索文件路径",
  searchPlaceholder: "筛选路径...",
  clearSearch: "清空搜索",
  backToAll: (folder) => `返回全仓 · ${folder}`,
  focusFolder: (folder) => `聚焦目录 ${folder}`,
  statusFilterGroup: "文件状态筛选",
  statusFilters: {
    all: "全部",
    changed: "已变更",
    active: "活动中",
    conflict: "冲突",
  },
  weightModeGroup: "面积权重维度",
  weightModes: {
    lines: "行数",
    churn: "改动量",
    tokens: "Tokens",
  },
  depthGroup: "目录聚合层级",
  depthLevel: (level) => `${level} 级`,
  linesUnit: (count) => `${count} 行`,
  tokensUnit: (count) => `${count} tokens`,
  conflictShort: "冲突",
  conflictLong: "多智能体写入冲突",
  editing: "编辑中",
  reading: "读取中",
  liveEditing: (agent, file) => `${agent}正在编辑 ${file}`,
  liveReading: (agent, file) => `${agent}正在读取 ${file}`,
  tileAriaConflict: (agents) => `冲突，${agents} 正在同时编辑`,
  tileAriaEditing: (agent) => `${agent} 正在编辑`,
  tileAriaReading: (agent) => `${agent} 正在读取`,
  tileAriaModifiedBy: (agent) => `由 ${agent} 修改`,
  tileAriaModified: "已修改",
  closeInspector: "关闭文件详情",
};

export function mergeRepoMapLabels(labels?: Partial<RepoMapLabels>): RepoMapLabels {
  if (!labels) return DEFAULT_REPO_MAP_LABELS;
  return {
    ...DEFAULT_REPO_MAP_LABELS,
    ...labels,
    statusFilters: { ...DEFAULT_REPO_MAP_LABELS.statusFilters, ...labels.statusFilters },
    weightModes: { ...DEFAULT_REPO_MAP_LABELS.weightModes, ...labels.weightModes },
  };
}
