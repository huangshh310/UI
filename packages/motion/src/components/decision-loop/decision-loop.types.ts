import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export interface LoopField {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
}
export interface LoopEvent {
  id: string;
  title: string;
  text?: string;
  source?: { name: string; logo?: ReactNode };
  fields?: readonly LoopField[];
  decision: { choice: string; scores: Record<string, number> };
  outcome?: "right" | "wrong";
}
export interface LoopAction {
  id: string;
  label: string;
  via?: string;
  logo?: ReactNode;
  count?: number;
}
export interface LoopRule {
  id: string;
  code: string;
  why?: string;
  test: (event: LoopEvent) => boolean;
}
export interface LoopModel {
  id: string;
  name: string;
  subtitle?: string;
  logo?: ReactNode;
  details?: readonly LoopField[];
}

/** 组件数据模型：待分流事件、可自动执行的动作与做出判断的模型 */
export interface DecisionLoopData {
  events: readonly LoopEvent[];
  actions: readonly LoopAction[];
  /** 打分模型；省略时以 labels.model 作为节点名称 */
  model?: LoopModel;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DecisionLoopLabels extends DataStateLabels {
  /** 未提供 model 时的模型节点名称 */
  model: string;
  /** 人工复核节点的默认名称 */
  review: string;
  /** 事件未提供 source 时的来源名称 */
  request: string;
  input: string;
  typedOutput: string;
  choice: string;
  rules: string;
  rulesHint: string;
  scoreRule: string;
  scoreWhy: string;
  thenLabel: string;
  actAlone: string;
  elseLabel: string;
  askPerson: string;
  notChecked: string;
  passed: string;
  failed: string;
  lower: string;
  raise: string;
  previous: string;
  next: string;
  play: string;
  pause: string;
  learn: string;
  position: (index: number, total: number) => string;
  eventCount: (count: string) => string;
  routing: (event: string, choice: string, score: string, target: string) => string;
}

export interface DecisionLoopBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  rules?: readonly LoopRule[];
  /** 人工复核节点；label 省略时使用 labels.review */
  review?: Partial<Omit<LoopAction, "id">>;
  threshold?: number;
  defaultThreshold?: number;
  onThresholdChange?: (value: number) => void;
  /** 受控的当前事件索引 */
  activeIndex?: number;
  /** 非受控的初始事件索引 */
  defaultActiveIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  /** 是否自动轮播事件；减少动态效果时默认暂停 */
  autoPlay?: boolean;
  onRoute?: (event: LoopEvent, to: string) => void;
  /** 覆盖动作计数格式 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DecisionLoopLabels>;
}

export type DecisionLoopProps<TSource = DecisionLoopData> = DecisionLoopBaseProps &
  DataSourceProps<DecisionLoopData, TSource>;
