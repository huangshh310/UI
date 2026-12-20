/**
 * JudgeBracket 的类型定义：候选方案、裁决、数据模型、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface Contender {
  id: string;
  name: string;
  icon?: ReactNode;
  meta?: ReactNode;
  output?: ReactNode;
}

export interface JudgeVerdict {
  /** 本场胜出方案的 id */
  winner: string;
  reason?: ReactNode;
  /** 按上、下两个席位排列，与胜负无关 */
  scores?: readonly [number, number];
}

/** 组件数据模型：候选方案、已收到的裁决与正在评审的场次 */
export interface JudgeBracketData {
  /** 2、4、8 或 16 份方案，首轮相邻配对 */
  contenders: readonly Contender[];
  /** 按从零开始的「轮次:场次」索引，例如 0:2 */
  verdicts?: Readonly<Record<string, JudgeVerdict>>;
  /** 正在评审的场次键 */
  judging?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface JudgeBracketLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  /** 按本轮参赛方案数（16/8/4/2）命名轮次 */
  stage: (size: number) => string;
  /** 非决赛场次名称；index 从 0 开始 */
  match: (stage: string, index: number) => string;
  judgingBadge: string;
  champion: (name: string) => string;
  progress: (stage: string, completed: number, total: number) => string;
  board: (count: number, judge?: string) => string;
  detail: string;
  pending: string;
  waitingPrevious: string;
  won: string;
  judgingBy: (judge?: string) => string;
  notJudged: string;
  judged: (judge?: string) => string;
  pick: (name: string) => string;
  srWinner: (name: string) => string;
  srJudging: string;
  /** 候选数量不是 2、4、8、16 时的提示 */
  invalidCount: (count: number) => string;
}

export interface JudgeBracketBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 顶部标题，默认取 labels.title */
  title?: string;
  /** 评审者名称 */
  judge?: string;
  /** 显示在标题旁的共同任务 */
  task?: string;
  /** 受控的固定查看场次键；null 表示跟随当前评审 */
  selectedMatch?: string | null;
  /** 非受控的初始固定查看场次键 */
  defaultSelectedMatch?: string | null;
  /** 固定或取消固定查看场次时触发 */
  onSelectedMatchChange?: (key: string | null) => void;
  /** 覆盖得分格式，默认保留一位小数 */
  formatScore?: (score: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<JudgeBracketLabels>;
  /** 提供后决赛详情显示采用按钮，点击时回传原始获胜方案 */
  onPick?: (winner: Contender) => void;
}

export type JudgeBracketProps<TSource = JudgeBracketData> = JudgeBracketBaseProps &
  DataSourceProps<JudgeBracketData, TSource>;
