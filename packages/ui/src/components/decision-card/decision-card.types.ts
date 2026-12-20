import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";
import type { ComponentProps, ReactNode } from "react";

export interface DecisionOption {
  id: string;
  title: string;
  summary?: string;
  recommended?: boolean;
  preview?: ReactNode;
  blocks?: readonly (readonly number[])[];
}

/** 一条待用户决定的问题 */
export interface DecisionCardItem {
  id: string;
  question: string;
  task?: string;
  kind?: "decision" | "pick" | "approval";
  options?: readonly DecisionOption[];
  facts?: readonly { label: string; value: ReactNode }[];
}

export type DecisionAnswer = { option: string } | { text: string } | "approve" | "decline";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DecisionCardLabels extends DataStateLabels {
  needsYou: string;
  later: string;
  show: string;
  recommended: string;
  approve: string;
  decline: string;
  own: string;
  send: string;
  previous: string;
  next: string;
  waiting: (count: number) => string;
  of: (index: number, count: number) => string;
}

export interface DecisionCardBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 作答回调；未提供时选项、审批与自定义回答只读不可提交 */
  onDecide?: (id: string, answer: DecisionAnswer) => void;
  /** 用户点击 Later / 按 Escape 折叠卡片时回传当前问题 ID */
  onLater?: (id: string) => void;
  /** 受控的折叠状态 */
  folded?: boolean;
  /** 非受控的初始折叠状态 */
  defaultFolded?: boolean;
  onFoldedChange?: (folded: boolean) => void;
  /** 受控的当前问题 ID */
  activeId?: string;
  /** 非受控的初始问题 ID */
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  /** 受控的已作答问题 ID；已作答的问题不再展示 */
  answered?: readonly string[];
  /** 非受控的初始已作答 ID */
  defaultAnswered?: readonly string[];
  onAnsweredChange?: (ids: readonly string[]) => void;
  /** 改变数值时展开卡片并聚焦当前选项 */
  reveal?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<DecisionCardLabels>;
}

export type DecisionCardProps<TSource = DecisionCardItem[]> = DecisionCardBaseProps &
  DataSourceProps<DecisionCardItem[], TSource>;
