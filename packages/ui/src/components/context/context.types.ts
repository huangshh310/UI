/**
 * Context 的类型定义：环形上下文窗口进度微胶囊与分段 Token 预算检查器。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type ContextSegmentTone = "primary" | "signal" | "success" | "warning";

export interface ContextSegment {
  id: string;
  label: string;
  tokens: number;
  tone?: ContextSegmentTone;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface ContextData {
  /** 模型最大上下文窗口 Token 容量 */
  maxTokens: number;
  /** 分段 Token 占用明细 */
  segments: ContextSegment[];
  /** 可选当前模型标识（如 "matt-pro"） */
  modelName?: string;
  /** 可选预估当轮会话成本说明（如 "~$0.024"） */
  costLabel?: string;
  /** 可选外部压缩后释放的 Token 数量 */
  savedTokens?: number;
}

export type ContextVariant = "pill" | "inline";
export type ContextSize = "sm" | "md";
export type ContextSurface = "default" | "subtle" | "glass";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ContextLabels extends DataStateLabels {
  title: string;
  triggerAria: (pct: number, used: string) => string;
  triggerStatusAria: (statusLabel: string) => string;
  saved: (tokens: string) => string;
  compact: string;
  compacting: string;
  remaining: (tokens: string) => string;
  statusHealthy: string;
  statusSuggestCompact: string;
  statusNearLimit: string;
  segmentAria: (label: string, share: number, tokens: string) => string;
}

export interface ContextBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  /** 面板标题，默认取 labels.title */
  title?: ReactNode;
  /** 展示形态：pill 紧凑环形微胶囊（点击展开浮层明细），inline 直接平铺明细卡片 */
  variant?: ContextVariant;
  /** 胶囊或面板紧凑度，默认 md */
  size?: ContextSize;
  /** 表面质感：default 发丝卡片、subtle 轻量填充、glass 毛玻璃，默认 default */
  surface?: ContextSurface;
  /** 是否展示成本徽章（当 data.costLabel 存在时生效），默认 true */
  showCost?: boolean;
  /** 建议压缩的占用百分比阈值（0~100），默认 80 */
  warnAt?: number;
  /** 接近上限的占用百分比阈值（0~100），默认 90 */
  criticalAt?: number;
  /** 外部压缩进行中状态；为 true 时禁用压缩按钮 */
  compacting?: boolean;
  /** 受控浮层展开态（variant="pill"） */
  open?: boolean;
  /** 非受控初始浮层展开态（variant="pill"） */
  defaultOpen?: boolean;
  /** 浮层展开态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 受控当前高亮分段 id */
  focusedSegmentId?: string | null;
  /** 非受控初始高亮分段 id */
  defaultFocusedSegmentId?: string | null;
  /** 高亮分段切换回调 */
  onFocusedSegmentChange?: (id: string | null) => void;
  /** 点击分段图例时回调原始分段数据 */
  onSegmentSelect?: (segment: ContextSegment) => void;
  /** 点击压缩上下文按钮时回调；未提供时不渲染压缩按钮 */
  onCompact?: (data: ContextData) => void;
  /** 覆盖 Token 数值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ContextLabels>;
}

export type ContextProps<TSource = ContextData> = ContextBaseProps &
  DataSourceProps<ContextData, TSource>;
