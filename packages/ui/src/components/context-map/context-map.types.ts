/**
 * ContextMap 的类型定义：用矩形树图展示上下文窗口被哪些内容占满，以及压缩前后的变化。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 内容类型，决定色块 */
export type ContextMapKind = "system" | "tools" | "memory" | "file" | "chat" | "result" | "summary";

/** 一个占用块 */
export interface ContextMapBlock {
  /** 稳定标识 */
  id: string;
  /** 名称 */
  label: string;
  /** 类型 */
  kind: ContextMapKind;
  /** 占用 token 数 */
  tokens: number;
  /** 补充说明 */
  detail?: string;
  icon?: ReactNode;
  items?: { label: string; icon?: ReactNode }[];
  /** 嵌套子块（如文件下的每个文档），面积按 token 占比在大块内部细分 */
  children?: ContextMapBlock[];
  /** 压缩过渡中：块闪烁提示即将被合并 */
  compacting?: boolean;
}

/** 压缩前后的对照数据 */
export interface ContextMapCompaction {
  /** 压缩前的内容块 */
  before: ContextMapBlock[];
  /** 压缩后的内容块 */
  after: ContextMapBlock[];
  /** 节省的 token 数；缺省时按前后差值计算 */
  saved?: number;
  summarized?: string[];
}

/** 对照视图 */
export type ContextMapView = "before" | "after";

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface ContextMapData {
  /** 当前内容块；提供 compaction 时作为「合并后」的兜底 */
  blocks: ContextMapBlock[];
  /** 窗口上限 token */
  limit: number;
  /** 压缩对照；传入 null 显示尚未压缩提示 */
  compaction?: ContextMapCompaction | null;
  /** 可选模型标识 */
  model?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ContextMapLabels extends DataStateLabels {
  title: string;
  usageAria: string;
  treemapAria: string;
  viewBefore: string;
  viewAfter: string;
  freeLabel: string;
  freeKind: string;
  outcomeKept: string;
  outcomeSummarized: string;
  outcomeRemoved: string;
  statKept: (count: number) => string;
  statSummarized: (count: number) => string;
  statRemoved: (count: number) => string;
  saved: (tokens: string) => string;
  notCompacted: string;
  tokensUsage: (amount: string, percentage: string) => string;
  tileAria: (
    label: string,
    amount: string,
    category: string,
    percentage: string,
    kind?: string,
  ) => string;
  kinds: Record<ContextMapKind, string>;
}

export interface ContextMapBaseProps
  extends Omit<ComponentProps<"section">, "title" | "onSelect" | "children">, DataStatusProps {
  /** 面板标题，缺省取 labels.title */
  title?: ReactNode;
  /** 模型标识；传入时覆盖 data.model */
  model?: string;
  /** 模型图标 */
  modelIcon?: ReactNode;
  /** 替代模型与窗口标签的智能体选择控件 */
  agentSelector?: ReactNode;
  /** 受控对照视图 */
  view?: ContextMapView;
  /** 非受控初始视图，默认 after */
  defaultView?: ContextMapView;
  /** 视图切换时触发 */
  onViewChange?: (view: ContextMapView) => void;
  /** 受控当前选中内容块 ID */
  selectedId?: string;
  /** 非受控初始选中内容块 ID */
  defaultSelectedId?: string;
  /** 选中内容块 ID 变化时触发 */
  onSelectedIdChange?: (blockId: string | undefined) => void;
  /** 选中内容块时触发 */
  onSelect?: (blockId: string, block?: ContextMapBlock) => void;
  /** 覆盖 Token 数值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ContextMapLabels>;
}

export type ContextMapProps<TSource = ContextMapData> = ContextMapBaseProps &
  DataSourceProps<ContextMapData, TSource>;
