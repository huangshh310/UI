/**
 * ContextRing 的类型定义：数据模型、文案、受控浮层状态与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 用量水位语义色调 */
export type ContextRingTone = "primary" | "warning" | "destructive";

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口转换 */
export interface ContextRingData {
  /** 已用量（token 数） */
  used: number;
  /** 上下文窗口总量（token 数），省略时默认 200000 */
  max?: number;
  /** 配速刻度（0–1）：按时间均匀消耗时此刻应该的用量比例 */
  paceAt?: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ContextRingLabels extends DataStateLabels {
  /** 明细浮层标题 */
  title: string;
  /** 压缩操作按钮文案 */
  compact: string;
  /** 空态触发器的可访问名称 */
  emptyAria: string;
  /** 加载态触发器的可访问名称 */
  loadingAria: string;
  /** 错误态触发器的可访问名称 */
  errorAria: string;
  /** 成功态触发器的可访问名称 */
  usageAria: (pct: number, usage: string) => string;
  /** 与配速持平时的提示文案 */
  paceEqual: (pacePct: number) => string;
  /** 超前配速时的提示文案 */
  paceAhead: (pacePct: number, points: number) => string;
  /** 落后配速时的提示文案 */
  paceBehind: (pacePct: number, points: number) => string;
}

export interface ContextRingBaseProps
  extends Omit<ComponentProps<"span">, "children" | "title">, DataStatusProps {
  /** 明细浮层标题，省略时取 labels.title */
  title?: ReactNode;
  /** 浮层中追加的自定义明细（如缓存详情、自动压缩目标、费用） */
  details?: ReactNode;
  /** SVG 尺寸（px），默认 16 */
  size?: number;
  /** 进入警示色调的用量比例（0–1），默认 0.75 */
  warnAt?: number;
  /** 进入危险色调的用量比例（0–1），默认 0.9 */
  criticalAt?: number;
  /** 受控明细浮层展开态 */
  open?: boolean;
  /** 非受控初始明细浮层展开态 */
  defaultOpen?: boolean;
  /** 明细浮层展开态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 压缩操作回调；提供时浮层渲染压缩按钮，未提供时不渲染 */
  onCompact?: (data: ContextRingData) => void;
  /** 覆盖 token 数值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<ContextRingLabels>;
}

export type ContextRingProps<TSource = ContextRingData> = ContextRingBaseProps &
  DataSourceProps<ContextRingData, TSource>;
