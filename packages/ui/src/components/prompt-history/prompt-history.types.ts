/**
 * PromptHistory 的类型定义：提示词版本树数据模型、文案与公开 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type PromptTurnStatus = "writing" | "done" | "failed" | "stopped";

export type PromptHistorySurface = "clean" | "classic";

export type PromptHistoryFilter = "all" | "active" | "files" | "pinned";

/** 单条提示词；parent 指向被编辑的上一条，形成版本树 */
export interface PromptTurn {
  id: string;
  prompt: string;
  parent?: string;
  status?: PromptTurnStatus;
  files?: readonly string[];
  cost?: number;
  model?: string;
  tokens?: number;
  timestamp?: string;
}

/** 组件数据模型：提示词版本树与当前所在分支的末端 */
export interface PromptHistoryData {
  turns: readonly PromptTurn[];
  /** 当前分支末端的提示词 id；省略时取最后一条 */
  head?: string;
}

export interface PromptAgent {
  id: string;
  name: string;
}

export interface PromptDraft {
  id: string;
  text: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PromptHistoryLabels extends DataStateLabels {
  /** 未提供 title 时的默认标题 */
  title: string;
  /** 未提供 agent 时的助手名称 */
  agentName: string;
  turnCount: (count: number) => string;
  versionCount: (count: number) => string;
  /** 有数据但筛选后无匹配时的提示 */
  noMatches: string;
  filterGroup: string;
  filterAll: string;
  filterActive: string;
  filterFiles: string;
  filterPinned: string;
  /** 搜索框的占位与可访问名称 */
  search: string;
  compareTitle: string;
  compareTarget: (version: number | null) => string;
  switchBranch: string;
  closeCompare: string;
  addedFiles: (files: readonly string[]) => string;
  removedFiles: (files: readonly string[]) => string;
  costDelta: (cost: string, increased: boolean) => string;
  compare: string;
  compareHint: string;
  retryPrompt: string;
  pin: string;
  unpin: string;
  version: (version: number) => string;
  failed: string;
  stopped: string;
  emptyPrompt: string;
  replying: (agentName: string) => string;
  fileCount: (count: number) => string;
  openBranchHint: string;
  editHint: string;
  editPrompt: string;
  sendVersion: string;
  /** 读屏描述片段之间的分隔符 */
  separator: string;
}

export interface PromptHistoryBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 点击当前分支上的提示词并提交修改时触发，由使用者生成新版本 */
  onEdit?: (turn: PromptTurn, prompt: string) => void;
  /** 点击已切离分支时触发，回调该分支的末端提示词 */
  onOpen?: (turn: PromptTurn) => void;
  /** 外部驱动的编辑草稿（例如实时同步的输入） */
  draft?: PromptDraft | null;
  agent?: PromptAgent;
  /** 标题旁的对话名称 */
  chat?: string;
  fileIcon?: (name: string) => ReactNode;
  /** 覆盖费用格式 */
  formatCost?: (amount: number) => string;
  /** 面板标题；省略时取 labels.title */
  title?: string;
  surface?: PromptHistorySurface;
  /** 显示搜索框 */
  searchable?: boolean;
  /** 显示分支筛选 */
  filterable?: boolean;
  /** 显示同父版本对比入口 */
  comparable?: boolean;
  /** 受控的筛选条件 */
  filter?: PromptHistoryFilter;
  /** 非受控的初始筛选条件，默认 "all" */
  defaultFilter?: PromptHistoryFilter;
  onFilterChange?: (filter: PromptHistoryFilter) => void;
  /** 受控的搜索关键词 */
  query?: string;
  /** 非受控的初始搜索关键词 */
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** 已收藏的提示词 id */
  pinnedIds?: readonly string[];
  /** 提供时每行渲染收藏按钮 */
  onTogglePin?: (turn: PromptTurn) => void;
  /** 提供时失败或已中止的提示词渲染重试按钮 */
  onRetryPrompt?: (turn: PromptTurn) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<PromptHistoryLabels>;
}

export type PromptHistoryProps<TSource = PromptHistoryData> = PromptHistoryBaseProps &
  DataSourceProps<PromptHistoryData, TSource>;
