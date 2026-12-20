/**
 * AgentTimeSplit 的类型定义：耗时分段数据模型、文案、受控高亮与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 单项耗时分段数据 */
export interface TimeSlice {
  id: string;
  label: string;
  ms: number;
  color?: string;
}

/** 列表条目别名 */
export type AgentTimeSplitItem = TimeSlice;

/** 组件数据模型：耗时分段列表 */
export type AgentTimeSplitData = readonly TimeSlice[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentTimeSplitLabels extends DataStateLabels {
  /** 默认卡片标题 */
  title: string;
  /** 右上角操作按钮文案 */
  action: string;
  /** 分段明细列表的读屏名称 */
  listLabel: (title: string, total: string) => string;
}

export interface AgentTimeSplitBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 卡片标题，默认读取 labels.title */
  title?: ReactNode;
  /** 是否以动态闪烁表示正在运行的最新刻度 */
  live?: boolean;
  /** 总刻度数（自动限制在 12~160） */
  ticks?: number;
  /** 标题前图标，传 null 隐藏 */
  icon?: ReactNode;
  /** 分段未指定 color 时依次使用的颜色 */
  palette?: readonly string[];
  /** 受控的当前高亮分段 id */
  activeId?: string;
  /** 非受控的初始高亮分段 id */
  defaultActiveId?: string;
  /** 悬停或聚焦导致高亮分段变化时触发 */
  onActiveIdChange?: (id: string | undefined) => void;
  /** 点击某分段明细时触发 */
  onSliceSelect?: (slice: TimeSlice) => void;
  /** 提供时右上角渲染操作按钮 */
  onAction?: () => void;
  /** 覆盖合计与各分段的耗时格式化 */
  formatValue?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentTimeSplitLabels>;
}

export type AgentTimeSplitProps<TSource = AgentTimeSplitData> = AgentTimeSplitBaseProps &
  DataSourceProps<AgentTimeSplitData, TSource>;
