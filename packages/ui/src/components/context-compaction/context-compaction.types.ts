import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type ContextEntryKind =
  "system" | "tools" | "user" | "assistant" | "tool" | "file" | "summary";

export type ContextCompactionLegendKind = "user" | "assistant" | "tool" | "file" | "summary";

export interface ContextEntryApp {
  name: string;
  /** 24 × 24 坐标系的单色路径。提供 icon 时优先使用 icon。 */
  path?: string;
  icon?: ReactNode;
  color?: string;
  tile?: string;
}

export interface ContextEntry {
  id: string;
  kind: ContextEntryKind;
  label: string;
  tokens: number;
  /** 摘要替换的原始记录。没有明细时也可单独提供压缩前用量和条数。 */
  replaces?: readonly ContextEntry[];
  before?: number;
  count?: number;
  apps?: readonly ContextEntryApp[];
  total?: number;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface ContextCompactionData {
  entries: readonly ContextEntry[];
  /** 上下文窗口容量，单位为 token */
  limit: number;
  /** 正在压缩的记录 ID */
  compacting?: readonly string[];
  /** 可选模型名称 */
  model?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ContextCompactionLabels extends DataStateLabels {
  title: string;
  meterAria: string;
  meterValueText: (used: string, limit: string) => string;
  ofLimit: (limit: string) => string;
  remainingAndThreshold: (remaining: string, threshold: string) => string;
  compactingCount: (count: number) => string;
  compactNow: string;
  entriesAria: (title: string) => string;
  tokens: (formatted: string) => string;
  entryCount: (count: number) => string;
  summaryTitle: (count: string) => string;
  summaryAnnouncement: (
    count: string | undefined,
    before: string | undefined,
    tokens: string,
  ) => string;
  kinds: Record<ContextEntryKind, string>;
  legend: Record<ContextCompactionLegendKind, string>;
}

export interface ContextCompactionBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  /** 任务名称，缺省取 labels.title */
  title?: ReactNode;
  /** 标题旁的模型名称；缺省读取 data.model */
  model?: string;
  /** 自动压缩阈值占容量的比例，默认 0.8 */
  threshold?: number;
  /** 禁用手动压缩按钮 */
  compactDisabled?: boolean;
  /** 可见行数，默认 7 */
  rows?: number;
  /** 受控固定预览明细的条目 ID */
  pinnedEntryId?: string;
  /** 非受控初始固定预览明细的条目 ID */
  defaultPinnedEntryId?: string;
  /** 固定预览明细条目变化回调 */
  onPinnedEntryChange?: (id: string | undefined) => void;
  /** 选择条目时回调原始条目 */
  onEntrySelect?: (entry: ContextEntry) => void;
  /** 请求手动压缩；未提供时不渲染底部压缩栏 */
  onCompact?: (entries: readonly ContextEntry[]) => void;
  /** 覆盖 Token 数值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ContextCompactionLabels>;
}

export type ContextCompactionProps<TSource = ContextCompactionData> = ContextCompactionBaseProps &
  DataSourceProps<ContextCompactionData, TSource>;
