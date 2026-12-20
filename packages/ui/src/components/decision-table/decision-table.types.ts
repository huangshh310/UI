/**
 * DecisionTable 的类型定义：数据模型、文案、事件与公开 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换。 */
export interface DecisionTableData {
  inputs: readonly DecisionInput[];
  outputs: readonly DecisionOutput[];
  rules: readonly DecisionRule[];
  /** 正在判定的请求；id 改变时重新逐行检查。 */
  request?: DecisionRequest;
  /** 页脚中的历史请求头像。 */
  history?: readonly DecisionRequest[];
  hitPolicy?: DecisionHitPolicy;
  agent?: DecisionAgent;
  version?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数。 */
export interface DecisionTableLabels extends DataStateLabels {
  title: string;
  noteColumn: string;
  hitPolicies: Record<DecisionHitPolicy, string>;
  hitPolicyAria: (label: string) => string;
  hitPolicyTitle: (label: string) => string;
  agentAria: (name: string) => string;
  ruleCount: (count: number) => string;
  unknownRequest: string;
  ruleNumber: (index: number) => string;
  ruleMatched: (index: number) => string;
  ruleMissed: (index: number) => string;
  ruleMatchesTag: string;
  ruleMissesTag: string;
  anyCondition: string;
  checkingRule: (current: number, total: number) => string;
  noRules: string;
  noRequest: string;
  noRuleMatched: string;
  matchedSingle: (index: number) => string;
  matchedMultiple: (indices: readonly number[]) => string;
  matchedAnnouncement: (ruleLabel: string) => string;
  recent: string;
  checkAgainAria: (name: string) => string;
  truthTrue: string;
  truthFalse: string;
  truthUnknown: string;
}

export interface DecisionTableBaseProps
  extends Omit<ComponentProps<"section">, "children">, DataStatusProps {
  /** 决策名称，显示在卡片头部；省略时取 labels.title。 */
  name?: string;
  hitPolicy?: DecisionHitPolicy;
  agent?: DecisionAgent;
  version?: string;
  /** 受控打开的规则明细索引；null 表示关闭。 */
  openRule?: number | null;
  /** 非受控初始打开的规则明细索引。 */
  defaultOpenRule?: number | null;
  /** 打开或关闭规则明细卡片时触发。 */
  onOpenRuleChange?: (index: number | null) => void;
  /** 点击页脚历史头像时触发；未提供时头像为静态展示。 */
  onPick?: (requestId: string) => void;
  /** 一次检查结束时调用，参数为命中的规则 id 列表。 */
  onDecide?: (ruleIds: string[]) => void;
  /** 每条规则检查耗时（毫秒），默认 420；0 或减少动态效果时立即显示结果。 */
  pace?: number;
  /** 覆盖默认请求值格式化（当输入列未定义 format 时生效）。 */
  formatValue?: (value: DecisionValue, input: DecisionInput) => string;
  /** 覆盖组件内部文案与状态文案。 */
  labels?: Partial<DecisionTableLabels>;
}

export type DecisionTableProps<TSource = DecisionTableData> = DecisionTableBaseProps &
  DataSourceProps<DecisionTableData, TSource>;
