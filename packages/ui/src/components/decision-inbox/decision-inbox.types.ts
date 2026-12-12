/**
 * DecisionInbox 的类型定义：一组等待快速拍板的决策，每项提供两个快捷答案。
 * 回答后行内闪现绿色确认，整行折叠收起；全部答完进入空态。
 */
import type { ComponentProps, ReactNode } from "react";

/** 选项的强调级别 */
export type DecisionInboxOptionTone = "primary" | "neutral" | "destructive";

/** 单个快捷答案 */
export interface DecisionInboxOption {
  /** 稳定标识，会随 onDecide / onAnswer 回传 */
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
  /** 是否提供「自定义回答…」入口 */
  allowCustom?: boolean;
}

export interface DecisionInboxProps extends Omit<ComponentProps<"section">, "title"> {
  /** 决策事项 */
  decisions: DecisionInboxItem[];
  /** 面板可访问名称，默认「待你决定」；不提供可视化标题 */
  title?: string;
  /** 计数行旁的说明 */
  description?: string;
  /** 做出选择时触发 */
  onDecide?: (decisionId: string, optionId: string) => void;
  /** 做出选择时触发（onDecide 的别名；同时传入时两者都会触发） */
  onAnswer?: (decisionId: string, optionId: string) => void;
  /** 撤回选择时触发 */
  onUndo?: (decisionId: string) => void;
  /** 提交自定义回答时触发；未提供时回退为 onDecide(id, "custom") */
  onCustomAnswer?: (decisionId: string, text: string) => void;
}
