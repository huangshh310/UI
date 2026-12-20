/**
 * AiDiffReview 的类型定义：差异数据模型、文案、受控勾选与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AiDiffLineType = "context" | "remove" | "add";
export type AiDiffReviewTheme = "obsidian" | "adaptive";

/** 单行差异条目 */
export interface AiDiffLine {
  id: string;
  lineNumber: number;
  type: AiDiffLineType;
  content: string;
}

/** 组件数据模型：文件信息与差异行列表 */
export interface AiDiffReviewData {
  /** 目标文件路径 */
  fileName: string;
  /** 可选变更意图摘要 */
  summary?: string;
  /** 可选语言标识角标（如 "css" / "json" / "tsx"） */
  language?: string;
  /** Diff 行列表 */
  lines: readonly AiDiffLine[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiDiffReviewLabels extends DataStateLabels {
  /** 无文件名时的默认标题 */
  title: string;
  /** 全选按钮文案 */
  selectAll: string;
  /** 全不选按钮文案 */
  deselectAll: string;
  /** 行复选框的无障碍名称 */
  acceptLine: (lineNumber: number) => string;
  /** 底部已勾选计数文案 */
  selectedCount: (selected: string, total: string) => string;
  /** 已应用状态提示文案 */
  appliedStatus: string;
  /** 应用按钮文案 */
  apply: (count: string) => string;
  /** 放弃全部变更按钮文案 */
  rejectAll: string;
  /** 重置审阅按钮文案 */
  reset: string;
}

export interface AiDiffReviewBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 非成功态或 data 缺失时显示在顶部的标题 */
  title?: ReactNode;
  /** 代码差异视口主题：自适应模式（adaptive）或曜石暗色舞台（obsidian） */
  theme?: AiDiffReviewTheme;
  /** 紧凑行距模式 */
  compact?: boolean;
  /** 禁用交互（例如流式生成或提交中） */
  disabled?: boolean;
  /** 是否处于已应用状态（由外部状态控制，组件不自行模拟成功） */
  applied?: boolean;
  /** 受控的已勾选变更行 ID 列表 */
  selectedIds?: string[];
  /** 非受控的初始已勾选变更行 ID 列表；省略时默认勾选全部变更行 */
  defaultSelectedIds?: string[];
  /** 勾选变更行集合变化时触发 */
  onSelectedIdsChange?: (ids: string[]) => void;
  /** 应用选中变更回调；未提供时不渲染应用按钮 */
  onApply?: (acceptedLineIds: string[]) => void;
  /** 全部放弃变更回调；未提供时不渲染放弃按钮 */
  onRejectAll?: () => void;
  /** 已应用态的重新审阅回调；仅在 applied 为 true 且提供时渲染重置按钮 */
  onReset?: () => void;
  /** 覆盖增删行数、勾选计数与行号的数字格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiDiffReviewLabels>;
}

export type AiDiffReviewProps<TSource = AiDiffReviewData> = AiDiffReviewBaseProps &
  DataSourceProps<AiDiffReviewData, TSource>;
