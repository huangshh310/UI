import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { CSSProperties, ReactNode } from "react";

/** 推理阶段：进行中或已完成 */
export type AiReasoningPhase = "thinking" | "completed";

/** 视觉与交互变体：传统卡片/柔光/行内，以及五种无框流式推理形态 */
export type AiReasoningVariant =
  "card" | "ghost" | "inline" | "stream" | "collapsible" | "tools" | "ticker" | "timer" | "sources";

/** tools 变体支持的语义工具图标 */
export type AiReasoningToolIcon = "search" | "read" | "terminal" | "edit" | "globe" | "tool";

/** tools 变体单步执行状态 */
export type AiReasoningStepStatus = "running" | "done" | "failed";

/** 一条思维链、工具调用或检索来源步骤 */
export interface AiReasoningStep {
  id: string;
  title: string;
  detail?: string;
  /** 进行中展示的临时详情（如检索查询词），完成后平滑切换为 detail */
  runningDetail?: string;
  /** 步骤耗时读数（如 "1.6s"） */
  duration?: string;
  /** 步骤执行时长（毫秒），用于 tools 变体实时计时与按序推进 */
  durationMs?: number;
  /** 步骤标签（如工具名或类别） */
  tag?: string;
  /** tools 变体工具图标类型 */
  icon?: AiReasoningToolIcon;
  /** tools 变体最终或当前执行状态 */
  status?: AiReasoningStepStatus;
  /** sources 变体外部链接（仅允许 http / https 协议） */
  href?: string;
  /** sources 变体展示域名（如 "owasp.org"） */
  domain?: string;
  /** sources 变体圆形徽标文字（默认取域名首字母） */
  badge?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiReasoningLabels extends DataStateLabels {
  /** 传统卡片推理进行中的默认标题 */
  thinking: string;
  /** 传统卡片推理完成的默认标题 */
  completed: string;
  /** collapsible / stream 形态进行中的微光标题 */
  streamThinking: string;
  /** 完成态动词（如「已思考」） */
  thoughtVerb: string;
  /** 完成态耗时格式化 */
  thoughtDuration: (seconds: number) => string;
  /** collapsible 形态可滚动推演区域无障碍名称 */
  streamRegionAria: string;
  /** tools 形态进行中的微光标题 */
  toolsWorking: string;
  /** tools 形态完成态动词（如「已调用 4 个工具」） */
  toolsUsedVerb: (count: number) => string;
  /** tools 形态时间线区域无障碍名称 */
  toolsRegionAria: string;
  /** timer 形态进行中标题前缀（如「思考中」） */
  timerThinking: string;
  /** sources 形态进行中微光标题 */
  sourcesSearching: string;
  /** sources 形态完成态摘要文案 */
  sourcesFoundVerb: (count: number) => string;
  /** sources 形态列表区域无障碍名称 */
  sourcesRegionAria: string;
  /** ticker / timer 展开轨迹区域无障碍名称 */
  traceRegionAria: string;
  /** 步骤计数 */
  stepCount: (count: number) => string;
}

export interface AiReasoningBaseProps extends DataStatusProps {
  /** 推理阶段 */
  phase?: AiReasoningPhase;
  /** 视觉与交互变体 */
  variant?: AiReasoningVariant;
  /** 自定义标题（默认按 phase 与 variant 取 labels） */
  title?: ReactNode;
  /** 推理总耗时读数（如 "2.6s"），未提供时在流式模式下使用实测秒数 */
  duration?: string;
  /** 思考 Token 计数读数（如 "486 tok"），未提供时不展示 */
  tokens?: string;
  /** 自播放逐条揭示的固定间隔（毫秒）；设置后按步骤依次揭示 */
  stepMs?: number;
  /** 自播放逐条揭示的各步延迟（毫秒数组），优先于 stepMs */
  delays?: readonly number[];
  /** 推理完成后是否等待 360ms 自动折叠正文 */
  collapseOnDone?: boolean;
  /** collapsible / stream 形态正文视口最大高度（像素），默认 180 */
  maxHeight?: number;
  /** 推理完成时回调实测耗时（秒，至少 1 秒） */
  onDone?: (seconds: number) => void;
  /** 受控展开状态 */
  expanded?: boolean;
  /** 非受控初始展开状态 */
  defaultExpanded?: boolean;
  /** 展开状态变化回调 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiReasoningLabels>;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}

/** 思维链步骤由使用者提供（data），或经 adapter 从自有结构转换 */
export type AiReasoningProps<TSource = AiReasoningStep[]> = AiReasoningBaseProps &
  DataSourceProps<AiReasoningStep[], TSource>;
