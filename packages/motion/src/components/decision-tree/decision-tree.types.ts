import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode, Ref } from "react";

export type TreeDecisionText =
  string | readonly (string | { text: string; note: string; source?: string })[];

export interface TreeDecisionOption {
  label: string;
  icon?: ReactNode;
  effects?: readonly TreeDecisionText[];
  apps?: readonly ReactNode[];
  pick?: boolean;
  next?: TreeQuestion;
}

export interface TreeQuestion {
  question: string;
  options: readonly TreeDecisionOption[];
}

export interface DecisionTreeItem extends TreeQuestion {
  id: string;
  agent: string;
  context?: string;
  model?: string;
  icon?: ReactNode;
  risk?: "high" | "medium" | "low";
}

export type TreeDecision = DecisionTreeItem;

export type DecisionTreeData = readonly DecisionTreeItem[];

export type TreeDecisionChoice =
  { index: number; option: TreeDecisionOption; path?: readonly number[] } | { other: string };

export interface DecisionTreeHandle {
  hover: (index: number | null) => void;
  choose: (index: number) => void;
  setOther: (text: string) => void;
  send: () => void;
  next: () => void;
  previous: () => void;
  peek: () => void;
}

export interface DecisionTreeLabels extends DataStateLabels {
  title: string;
  waitingCount: (count: number) => string;
  pagerPosition: (current: number, total: number) => string;
  previousDecision: string;
  nextDecision: string;
  riskHigh: string;
  riskMedium: string;
  agentPick: string;
  agentNote: string;
  followUpCount: (count: number) => string;
  otherTrigger: string;
  otherAria: string;
  otherPlaceholder: string;
  send: string;
  sending: string;
  sentReceipt: (name: string) => string;
  submitError: string;
  hintPick: string;
  hintThen: string;
  hintNext: string;
  allResolved: string;
}

export interface DecisionTreeBaseProps
  extends Omit<ComponentProps<"div">, "ref" | "children" | "title">, DataStatusProps {
  title?: ReactNode;
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  onChoose?: (
    decision: DecisionTreeItem,
    choice: TreeDecisionChoice,
  ) => string | void | Promise<string | void>;
  ref?: Ref<DecisionTreeHandle>;
  allowOther?: boolean;
  labels?: Partial<DecisionTreeLabels>;
}

export type DecisionTreeProps<TSource = DecisionTreeData> = DecisionTreeBaseProps &
  DataSourceProps<DecisionTreeData, TSource>;
