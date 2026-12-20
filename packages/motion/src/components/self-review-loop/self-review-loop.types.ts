import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ReviewPhase = "writing" | "reviewing" | "done";
export type SelfReviewSurface = "clean" | "classic";

/** 一轮起草与评审：组件数据模型的列表条目 */
export interface SelfReviewLoopItem {
  id: string;
  /** 本轮草稿摘要 */
  draft: string;
  /** 评审意见 */
  critique?: string;
  /** 评审得分 */
  score?: number;
  /** 本轮阶段；省略视为 done */
  phase?: ReviewPhase;
}

export interface ReviewAgent {
  id: string;
  name: string;
  color?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SelfReviewLoopLabels extends DataStateLabels {
  /** 默认面板标题 */
  title: string;
  /** 未提供 writer 时的起草代理名称 */
  writer: string;
  /** 未提供 critic 时的评审代理名称 */
  critic: string;
  /** 轮次列表的无障碍名称 */
  roundList: string;
  statusPassed: (round: number) => string;
  statusExhausted: (maxRounds: number) => string;
  statusWriting: (round: number) => string;
  statusReviewing: (round: number) => string;
  statusDone: (rounds: number) => string;
  roundWriting: (round: number) => string;
  roundReviewing: (round: number) => string;
  /** 螺旋中心的通过提示 */
  passed: string;
  /** 螺旋中心的阈值提示 */
  threshold: (value: string) => string;
}

export interface SelfReviewLoopBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  writer?: ReviewAgent;
  critic?: ReviewAgent;
  /** 通过阈值 */
  threshold?: number;
  /** 最大轮数，1~12 */
  maxRounds?: number;
  /** 任务说明 */
  task?: ReactNode;
  /** 面板标题，默认 labels.title */
  title?: ReactNode;
  surface?: SelfReviewSurface;
  /** 覆盖得分与增量的数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<SelfReviewLoopLabels>;
  /** 提供时轮次行可点击，回调该轮数据与序号 */
  onRoundSelect?: (round: SelfReviewLoopItem, index: number) => void;
}

export type SelfReviewLoopProps<TSource = readonly SelfReviewLoopItem[]> = SelfReviewLoopBaseProps &
  DataSourceProps<readonly SelfReviewLoopItem[], TSource>;
