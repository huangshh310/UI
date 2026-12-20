import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { CSSProperties, ReactNode } from "react";

/** 推理阶段：进行中或已完成 */
export type AiReasoningPhase = "thinking" | "completed";
export type AiReasoningVariant = "card" | "ghost" | "inline";

/** 一条思维链步骤 */
export interface AiReasoningStep {
  id: string;
  title: string;
  detail?: string;
  /** 步骤耗时读数（如 "0.6s"） */
  duration?: string;
  /** 步骤标签（如工具名或类别） */
  tag?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiReasoningLabels extends DataStateLabels {
  /** 推理进行中的默认标题 */
  thinking: string;
  /** 推理完成的默认标题 */
  completed: string;
  /** 步骤计数 */
  stepCount: (count: number) => string;
}

export interface AiReasoningBaseProps extends DataStatusProps {
  /** 推理阶段 */
  phase?: AiReasoningPhase;
  /** 视觉变体：标准卡片（card）、柔光内嵌（ghost）或极简行内折叠（inline） */
  variant?: AiReasoningVariant;
  /** 自定义标题（默认按 phase 取 labels.thinking / labels.completed） */
  title?: ReactNode;
  /** 推理总耗时读数（如 "2.6s"），未提供时不展示 */
  duration?: string;
  /** 思考 Token 计数读数（如 "486 tok"），未提供时不展示 */
  tokens?: string;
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
