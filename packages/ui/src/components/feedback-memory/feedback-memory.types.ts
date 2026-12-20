/**
 * FeedbackMemory 的类型定义：反馈、规则数据模型、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface MemoryFeedback {
  id: string;
  text: string;
  author?: string;
  source?: { label: string; icon?: ReactNode };
  at?: string;
  /** 促成的规则 id；省略表示仍在学习 */
  rule?: string;
}

export interface MemoryRule {
  id: string;
  text: string;
  topic?: string;
  color?: string;
  used?: number;
  /** new 表示待审核，kept 或省略表示已保留 */
  state?: "new" | "kept";
}

/** 学习规则的智能体身份 */
export interface FeedbackMemoryAgent {
  id: string;
  name: string;
  color?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface FeedbackMemoryData {
  /** 按时间从早到晚排列的反馈 */
  feedback: readonly MemoryFeedback[];
  /** 已学到或待审核的规则 */
  rules: readonly MemoryRule[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface FeedbackMemoryLabels extends DataStateLabels {
  /** 区域的默认可访问名称 */
  title: string;
  feedbackHeading: string;
  earlier: (count: number) => string;
  noFeedback: string;
  /** 规则列标题；未提供 agent 时 name 为 undefined */
  learnedHeading: (agentName: string | undefined) => string;
  learningHeading: (agentName: string | undefined) => string;
  newCount: (count: number) => string;
  learningPlaceholder: string;
  noRules: string;
  becameRule: (rule: string) => string;
  stillLearning: string;
  notKept: string;
  corrections: (count: number) => string;
  newRule: string;
  keep: string;
  forget: string;
  used: (count: number) => string;
  notUsed: string;
  summaryKept: (count: number) => string;
  summaryLearning: (count: number) => string;
  summaryPending: (count: number) => string;
}

export interface FeedbackMemoryBaseProps
  extends Omit<ComponentProps<"section">, "children">, DataStatusProps {
  /** 智能体名称和像素标记，id 决定标记形状 */
  agent?: FeedbackMemoryAgent;
  /** 展示最近几条反馈；更早的只显示数量，仍计入规则证据 */
  limit?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<FeedbackMemoryLabels>;
  /** 保留待审核规则；未提供时不渲染 Keep 按钮 */
  onKeep?: (id: string) => void;
  /** 忘记待审核规则；未提供时不渲染 Forget 按钮 */
  onForget?: (id: string) => void;
}

export type FeedbackMemoryProps<TSource = FeedbackMemoryData> = FeedbackMemoryBaseProps &
  DataSourceProps<FeedbackMemoryData, TSource>;
