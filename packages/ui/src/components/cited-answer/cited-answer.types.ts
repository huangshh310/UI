import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface CitedSource {
  id: string;
  site: string;
  title: string;
  url?: string;
  date?: Date | string | number;
  quote?: string;
  highlight?: readonly string[];
  icon?: ReactNode;
}

export interface CitedSegment {
  text: string;
  cite?: readonly string[];
  paragraph?: boolean;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface CitedAnswerData {
  segments: readonly CitedSegment[];
  sources: readonly CitedSource[];
  pagesRead?: number;
}

/** CitedAnswer 内部生成的全部文案；含变量的文案为函数 */
export interface CitedAnswerLabels extends DataStateLabels {
  /** 顶部来源数量摘要 */
  sourcesCount: (count: number) => string;
  /** 顶部已阅读页数补充 */
  pagesRead: (count: number) => string;
  /** 正文引用编号的无障碍名称 */
  markerAriaLabel: (index: number, source: CitedSource) => string;
  /** 预览区域的无障碍名称 */
  previewRegion: (source: CitedSource) => string;
  /** 关闭来源预览按钮的无障碍名称 */
  closePreview: string;
  /** 打开来源按钮/链接文字 */
  openSource: string;
  /** 复制引文按钮文字 */
  copyQuote: string;
  /** 复制完成后的按钮文字 */
  copied: string;
  /** 复制成功时的状态栏提示 */
  copySuccess: string;
  /** 复制失败时的状态栏提示 */
  copyFailure: string;
  /** 悬停/聚焦来源标签时底栏引用统计 */
  citedByCount: (count: number) => string;
  /** 展开来源预览时底栏提示 */
  quoteFrom: (site: string) => string;
  /** 默认底栏统计文案 */
  citationSummary: (total: number, cited: number) => string;
  /** 底栏操作按钮默认文字 */
  action: string;
}

export interface CitedAnswerBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 可选卡片标题，非成功态时保持可见 */
  title?: ReactNode;
  /** 受控当前展开预览的来源 id；null 表示收起 */
  open?: string | null;
  /** 非受控初始展开的来源 id */
  defaultOpen?: string;
  /** 预览展开来源变化回调 */
  onPreviewChange?: (id: string | null) => void;
  /** 接管「打开来源」操作回调 */
  onOpenSource?: (source: CitedSource) => void;
  /** 底栏行动按钮回调；未提供时不渲染该按钮 */
  onAction?: () => void;
  /** 底栏行动按钮文案；省略时使用 labels.action */
  actionLabel?: ReactNode;
  /** 覆盖来源日期的展示格式 */
  formatDate?: (date: Date | string | number) => string;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<CitedAnswerLabels>;
}

export type CitedAnswerProps<TSource = CitedAnswerData> = CitedAnswerBaseProps &
  DataSourceProps<CitedAnswerData, TSource>;
