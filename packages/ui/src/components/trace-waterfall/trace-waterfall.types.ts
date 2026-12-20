/**
 * TraceWaterfall 的类型定义：把一次智能体运行拆成时间轴上的 LLM、工具与子代理条带。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 条带类型，决定颜色与行内图标 */
export type TraceWaterfallKind = "agent" | "llm" | "tool";

/** 条带状态 */
export type TraceWaterfallStatus = "running" | "done" | "failed";

/** 一个调用跨度；children 表示嵌套调用 */
export interface TraceWaterfallSpan {
  /** 稳定标识 */
  id: string;
  /** 调用名称 */
  name: string;
  /** 类型 */
  kind: TraceWaterfallKind;
  /** 状态 */
  status: TraceWaterfallStatus;
  /** 开始时间（毫秒时间戳） */
  start: number;
  /** 结束时间；运行中缺省 */
  end?: number;
  /** 一行摘要 */
  detail?: string;
  /** 模型标识 */
  model?: string;
  /** 成本（美元） */
  cost?: number;
  /** 输入 token */
  tokensIn?: number;
  /** 输出 token */
  tokensOut?: number;
  /** 输入预览 */
  input?: string;
  /** 输出预览 */
  output?: string;
  /** 错误信息 */
  error?: string;
  /** 嵌套调用 */
  children?: TraceWaterfallSpan[];
}

/** 组件数据模型：一次运行的根跨度，children 递归表示嵌套调用 */
export type TraceWaterfallData = TraceWaterfallSpan;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface TraceWaterfallLabels extends DataStateLabels {
  /** 默认面板标题 */
  title: string;
  /** 标题旁的跨度计数徽标 */
  spanCount: (count: number) => string;
  /** live 模式徽标 */
  live: string;
  /** 类型图例与行内读屏文案 */
  agent: string;
  llm: string;
  tool: string;
  /** 状态读屏文案 */
  running: string;
  done: string;
  failed: string;
  /** 统计区 */
  statDuration: string;
  statCost: string;
  statTokens: string;
  statLlmCalls: string;
  statToolCalls: string;
  statErrors: string;
  /** 刻度轴列标题 */
  axisSpan: string;
  axisCost: string;
  /** 最慢调用徽标 */
  slowest: string;
  /** 无成本占位 */
  noCost: string;
  /** 子树折叠按钮的无障碍名称 */
  expandChildren: (name: string) => string;
  collapseChildren: (name: string) => string;
  /** 详情字段 */
  detailModel: string;
  detailCost: string;
  detailTokens: string;
  detailNote: string;
  tokensInOut: (tokensIn: number, tokensOut: number) => string;
  input: string;
  output: string;
}

export interface TraceWaterfallBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 运行中的当前时间；提供后绘制「现在」竖线与运行中条带 */
  now?: number;
  /** 实时模式：内部推进时钟，运行中条带随时间伸长、now 线右移 */
  live?: boolean;
  /** 时间原点；缺省时以根跨度 start 为 0 */
  startedAt?: number;
  /** 受控展开的跨度 id */
  openId?: string;
  /** 非受控初始展开的跨度 id */
  defaultOpenId?: string;
  /** 展开跨度变化时触发 */
  onOpenChange?: (id: string | undefined) => void;
  /** 是否标出最慢调用，默认 true */
  markSlowest?: boolean;
  /** 时间轴最小范围（毫秒），默认 1000 */
  minRange?: number;
  /** 成本格式化，默认美元两位小数 */
  formatCost?: (cost: number) => string;
  /** 时长格式化，默认 ms / s / m 自适应 */
  formatDuration?: (ms: number) => string;
  /** 面板标题，默认 labels.title */
  title?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<TraceWaterfallLabels>;
}

export type TraceWaterfallProps<TSource = TraceWaterfallData> = TraceWaterfallBaseProps &
  DataSourceProps<TraceWaterfallData, TSource>;
