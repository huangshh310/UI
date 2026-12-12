/**
 * TraceWaterfall 的类型定义：把一次智能体运行拆成时间轴上的 LLM、工具与子代理条带。
 */
import type { ComponentProps } from "react";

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

export interface TraceWaterfallProps extends Omit<ComponentProps<"section">, "title"> {
  /** 根跨度 */
  root: TraceWaterfallSpan;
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
  /** 面板标题，默认「运行追踪」 */
  title?: string;
}
