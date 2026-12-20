/**
 * DecisionInbox 的类型定义：一组等待快速拍板的决策，每项提供两个快捷答案。
 * 回答后行内闪现绿色确认，整行折叠收起；全部答完进入空态。
 */
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";
import type { ComponentProps, ReactNode } from "react";

/** 选项的强调级别 */
export type DecisionInboxOptionTone = "primary" | "neutral" | "destructive";

/** 单个快捷答案 */
export interface DecisionInboxOption {
  /** 稳定标识，会随 onDecide 回传 */
  id: string;
  /** 按钮文案 */
  label: string;
  /** 可选的补充说明 */
  description?: string;
  /** 强调级别，默认 neutral */
  tone?: DecisionInboxOptionTone;
}

/** 一条待决策事项 */
export interface DecisionInboxItem {
  /** 稳定标识 */
  id: string;
  /** 需要回答的问题 */
  question: string;
  /** 提问来源，例如「财务助手」；与 ago 一起拼成元信息行 */
  agent?: string;
  /** 相对时间，例如「2 分钟前」 */
  ago?: string;
  /** 背景上下文（拼在元信息行末尾） */
  context?: string;
  /** 自定义元信息节点，优先于 agent/ago/context 渲染 */
  meta?: ReactNode;
  /** 快捷答案，建议 2 个；超过 2 个时自动换行 */
  options: DecisionInboxOption[];
  /** 是否提供「自定义回答…」入口（还需提供 onCustomAnswer） */
  allowCustom?: boolean;
}

/** 一行的回答阶段：确认中（可撤回）→ 折叠中 → 已完成（从列表移除） */
export type DecisionInboxPhase = "confirming" | "collapsing" | "done";

/** 一条已作出的回答 */
export interface DecisionInboxAnswer {
  /** 选项 ID；自定义回答为 "custom" */
  optionId: string;
  /** 确认态展示的答案文案 */
  label: string;
  phase: DecisionInboxPhase;
}

/** 以决策 ID 为键的回答集合 */
export interface DecisionInboxAnswers {
  [decisionId: string]: DecisionInboxAnswer;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DecisionInboxLabels extends DataStateLabels {
  /** 面板默认可访问名称 */
  title: string;
  /** 计数行：仍在等待的数量 */
  waiting: (count: number) => string;
  /** 计数行：没有等待项 */
  none: string;
  /** 空态说明 */
  emptyHint: string;
  /** 读屏播报：已选择某答案 */
  selected: (label: string) => string;
  undo: string;
  customEntry: string;
  customInput: string;
  customPlaceholder: string;
  customSubmit: string;
  customCancel: string;
  /** 自定义回答在确认态展示的文案 */
  customAnswer: (text: string) => string;
}

export interface DecisionInboxBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  /** 面板可访问名称，默认取 labels.title；不提供可视化标题 */
  title?: string;
  /** 计数行旁的说明 */
  description?: string;
  /** 受控的回答集合；传入 {} 可重置全部回答 */
  answers?: DecisionInboxAnswers;
  /** 非受控的初始回答集合 */
  defaultAnswers?: DecisionInboxAnswers;
  /** 回答集合变化（作答、阶段推进、撤回）时触发 */
  onAnswersChange?: (answers: DecisionInboxAnswers) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<DecisionInboxLabels>;
  /** 选择快捷答案时触发；未提供时不渲染答案按钮 */
  onDecide?: (decisionId: string, optionId: string) => void;
  /** 撤回选择时触发；未提供时确认态不渲染撤回按钮 */
  onUndo?: (decisionId: string) => void;
  /** 提交自定义回答时触发；未提供时不渲染自定义回答入口 */
  onCustomAnswer?: (decisionId: string, text: string) => void;
}

export type DecisionInboxProps<TSource = DecisionInboxItem[]> = DecisionInboxBaseProps &
  DataSourceProps<DecisionInboxItem[], TSource>;
