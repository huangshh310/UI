import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

/** 工具调用自身的执行状态（区别于数据加载状态 status） */
export type ToolCallCardStatus = "running" | "success" | "error";
export type ToolCallCardSurface = "clean" | "classic";

/** 组件数据模型：一次工具调用记录 */
export interface ToolCallCardData {
  /** 工具名称 */
  name: string;
  /** 执行状态 */
  state: ToolCallCardStatus;
  /** 头部摘要 */
  summary?: ReactNode;
  /** 入参载荷，字符串原样展示，其余序列化为 JSON */
  args?: unknown;
  /** 返回结果载荷 */
  result?: unknown;
  /** state 为 "error" 时展示的失败信息 */
  failure?: string;
  /** 运行中的起始时间戳（ms），用于实时计时 */
  startedAt?: number;
  /** 已完成的耗时（ms） */
  duration?: number;
}

/** ToolCallCard 内部生成的全部文案 */
export interface ToolCallCardLabels extends DataStateLabels {
  /** 运行中且无耗时时的状态文字 */
  running: string;
  /** 失败状态文字 */
  failed: string;
  /** 运行中尚无结果时的提示 */
  waiting: string;
  /** 入参区块标题 */
  arguments: string;
  /** 结果区块标题 */
  result: string;
  /** 失败调用的重试按钮文字 */
  retryCall: string;
  /** 复制按钮的无障碍名称 */
  copy: (section: string) => string;
  /** 复制成功后的无障碍名称 */
  copied: string;
  /** 长内容展开按钮 */
  expand: string;
  /** 长内容收起按钮 */
  collapse: string;
}

export interface ToolCallCardBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 头部图标；省略时为扳手图标 */
  icon?: ReactNode;
  /** 非受控的初始展开状态；省略时按 openOnError 推导 */
  defaultOpen?: boolean;
  /** 受控的展开状态 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 未指定 defaultOpen 时，失败调用是否默认展开 */
  openOnError?: boolean;
  /** 提供时失败调用渲染「重试调用」按钮，回调当前调用记录 */
  onRetryCall?: (call: ToolCallCardData) => void;
  /** 折叠状态下长载荷的最大高度（px） */
  maxCodeHeight?: number;
  surface?: ToolCallCardSurface;
  /** 覆盖耗时格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ToolCallCardLabels>;
}

export type ToolCallCardProps<TSource = ToolCallCardData> = ToolCallCardBaseProps &
  DataSourceProps<ToolCallCardData, TSource>;

/** ToolCallGroup 内部生成的全部文案 */
export interface ToolCallGroupLabels {
  /** 分组标题，参数为子卡片数量 */
  title: (count: number) => string;
  /** 存在运行中调用时的分组标题 */
  running: string;
  /** 失败数量提示 */
  failed: (count: number) => string;
}

export interface ToolCallGroupProps extends Omit<ComponentProps<"div">, "children"> {
  /** ToolCallCard 子卡片 */
  children: ReactNode;
  /** 分组总耗时（ms）；省略时累加子卡片耗时 */
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: ToolCallCardSurface;
  /** 覆盖耗时格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖分组文案 */
  labels?: Partial<ToolCallGroupLabels>;
}
