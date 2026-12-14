/**
 * DecisionTable 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

/** 输入列的数据类型，决定条件如何与请求值比较。 */
export type DecisionInputType = "number" | "string" | "boolean";
/** 请求值可以是字符串、数字、布尔值或缺失。 */
export type DecisionValue = string | number | boolean | null | undefined;
/** 输出徽章的语义色调。 */
export type DecisionOutputTone = "ok" | "warn" | "bad" | "info";
/** DMN 命中策略：唯一、首个、优先级、任意或汇总。 */
export type DecisionHitPolicy = "U" | "F" | "P" | "A" | "C";

export interface DecisionInput {
  id: string;
  label: string;
  type?: DecisionInputType;
  /** 把请求值格式化为请求芯片与明细中的文本。 */
  format?: (value: DecisionValue) => string;
  /** 列宽权重，默认 1。 */
  width?: number;
}

export interface DecisionOutput {
  id: string;
  label: string;
  /** 列宽权重，默认 1。 */
  width?: number;
}

export interface DecisionOutputBadge {
  text: string;
  tone?: DecisionOutputTone;
  logo?: ReactNode;
}

export type DecisionOutputValue = string | DecisionOutputBadge;

export interface DecisionRule {
  id: string;
  /** 输入 id 到 DMN 一元测试的映射；缺失或 "-" 表示任意值。 */
  when: Readonly<Record<string, string>>;
  /** 输出 id 到文本或带色调徽章的映射。 */
  then: Readonly<Record<string, DecisionOutputValue>>;
  note?: string;
}

export interface DecisionRequest {
  id: string;
  name: string;
  photo?: string;
  source?: string;
  sourceLogo?: ReactNode;
  detail?: string;
  values: Readonly<Record<string, DecisionValue>>;
}

export interface DecisionAgent {
  id: string;
  name: string;
}

export interface DecisionTableProps extends Omit<ComponentProps<"section">, "children"> {
  /** 决策名称，显示在卡片头部。 */
  name: string;
  inputs: readonly DecisionInput[];
  outputs: readonly DecisionOutput[];
  rules: readonly DecisionRule[];
  /** 正在判定的请求；id 改变时重新逐行检查。 */
  request: DecisionRequest;
  hitPolicy?: DecisionHitPolicy;
  agent?: DecisionAgent;
  version?: string;
  /** 页脚中的历史请求人脸。 */
  history?: readonly DecisionRequest[];
  onPick?: (requestId: string) => void;
  /** 一次检查结束时调用，参数为命中的规则 id 列表。 */
  onDecide?: (ruleIds: string[]) => void;
  /** 每条规则检查耗时（毫秒），默认 420；0 或减少动态效果时立即显示结果。 */
  pace?: number;
}
