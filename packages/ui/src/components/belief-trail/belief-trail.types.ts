/**
 * BeliefTrail 的类型定义：数据模型、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 一份被阅读的资料；belief 省略表示正在阅读 */
export interface BeliefTrailItem {
  id: string;
  title: string;
  domain?: string;
  icon?: ReactNode;
  href?: string;
  /** 读完这份资料后「是」的概率，0~100 */
  belief?: number;
  note?: string;
}

/** 资料列表数据模型 */
export type BeliefTrailData = BeliefTrailItem[];

/** 执行阅读的智能体；省略时不渲染读屏身份 */
export interface BeliefTrailAgent {
  id: string;
  name: string;
  color?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface BeliefTrailLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  no: string;
  yes: string;
  undecided: string;
  verdict: (answer: string, percent: number) => string;
  reading: (current: number, total: number) => string;
  waiting: string;
  entryReading: string;
  entryRead: string;
  conclusion: string;
  /** 每条资料的读屏说明：变化量、「是」的标签、当前概率与依据 */
  entryDetail: (shift: string, yes: string, value: number, note?: string) => string;
}

export interface BeliefTrailBaseProps
  extends Omit<ComponentProps<"section">, "children">, DataStatusProps {
  /** 预计阅读的资料总数，用于渲染待读占位；默认等于已提供的资料数 */
  expected?: number;
  /** 阅读前「是」的概率，0~100 */
  prior?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<BeliefTrailLabels>;
  agent?: BeliefTrailAgent;
  question?: string;
}

export type BeliefTrailProps<TSource = BeliefTrailData> = BeliefTrailBaseProps &
  DataSourceProps<BeliefTrailData, TSource>;
