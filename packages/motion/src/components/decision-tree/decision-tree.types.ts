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
export interface TreeDecision extends TreeQuestion {
  id: string;
  agent: string;
  context?: string;
  model?: string;
  icon?: ReactNode;
  risk?: "high" | "medium" | "low";
}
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
export interface DecisionTreeProps extends Omit<ComponentProps<"div">, "ref" | "children"> {
  decisions: readonly TreeDecision[];
  onChoose?: (
    decision: TreeDecision,
    choice: TreeDecisionChoice,
  ) => string | void | Promise<string | void>;
  ref?: Ref<DecisionTreeHandle>;
  allowOther?: boolean;
}
