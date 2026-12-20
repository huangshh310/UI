/**
 * Waterfall 的公开类型定义：多步调用链路追踪与嵌套耗时火焰图契约。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type WaterfallSpanTone = "default" | "signal" | "success" | "warning" | "destructive";

/** 组件数据模型的列表条目：一个调用步骤，children 表示嵌套触发的子级步骤 */
export interface WaterfallItem {
  value: string;
  label: string;
  /** 相对起始毫秒数 */
  start: number;
  /** 持续耗时毫秒数 */
  duration: number;
  /** 耗时条语义色调 */
  tone?: WaterfallSpanTone;
  /** 附加指标文案（如 Token 用量、状态码或缓存命中标记）；任一步骤提供时显示指标列 */
  meta?: string;
  /** 嵌套触发的子级调用步骤 */
  children?: WaterfallItem[];
}

export interface WaterfallMilestone {
  /** 里程碑时刻（毫秒） */
  time: number;
  /** 里程碑标签（如首字到达 TTFT） */
  label: string;
}

/** 组件内部生成的全部文案 */
export interface WaterfallLabels extends DataStateLabels {
  /** 显示控制按钮但未提供 title 时的工具栏标题 */
  title: string;
  /** 未提供 ariaLabel 与 title 时树表的无障碍名称 */
  region: string;
  /** 「全部展开」按钮 */
  expandAll: string;
  /** 「全部折叠」按钮 */
  collapseAll: string;
  /** 步骤列标题 */
  nameColumn: string;
  /** 指标列标题 */
  metaColumn: string;
  /** 时间轴列的读屏名称 */
  timelineColumn: string;
  /** 步骤缺少 meta 时的占位 */
  noMeta: string;
}

export interface WaterfallBaseProps
  extends
    Omit<ComponentProps<"div">, "title" | "children" | "defaultValue" | "onChange" | "onSelect">,
    DataStatusProps {
  /** 树表的无障碍名称；缺省时依次取 title、labels.region */
  ariaLabel?: string;
  /** 可选顶部面板标题 */
  title?: ReactNode;
  /** 是否展示「全部展开 / 全部折叠」控制按钮（仅成功态可用） */
  showControls?: boolean;
  /** 贯穿所有行的时间轴里程碑标记 */
  milestones?: WaterfallMilestone[];
  /** 可视时间范围 [start, end]（毫秒），用于缩放或平移时间窗口 */
  range?: [number, number];
  /** 时间轴最大刻度数，默认 4 */
  maxTicks?: number;
  /** 受控选中步骤 value */
  value?: string | null;
  /** 非受控初始选中步骤 value */
  defaultValue?: string | null;
  /** 选中步骤变化回调 */
  onValueChange?: (value: string | null, item?: WaterfallItem) => void;
  /** 受控展开步骤 value 列表 */
  expanded?: string[];
  /** 非受控初始展开步骤 value 列表 */
  defaultExpanded?: string[];
  /** 展开步骤变化回调 */
  onExpandedChange?: (expanded: string[]) => void;
  /** 自定义耗时文案格式化函数 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<WaterfallLabels>;
}

export type WaterfallProps<TSource = WaterfallItem[]> = WaterfallBaseProps &
  DataSourceProps<WaterfallItem[], TSource>;
