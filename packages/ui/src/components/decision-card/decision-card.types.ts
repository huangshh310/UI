import type { ComponentProps, ReactNode } from "react";

export interface DecisionOption {
  id: string;
  title: string;
  summary?: string;
  recommended?: boolean;
  preview?: ReactNode;
  blocks?: readonly (readonly number[])[];
}
export interface Decision {
  id: string;
  question: string;
  task?: string;
  kind?: "decision" | "pick" | "approval";
  options?: readonly DecisionOption[];
  facts?: readonly { label: string; value: ReactNode }[];
}
export type DecisionAnswer = { option: string } | { text: string } | "approve" | "decline";
export interface DecisionCardLabels {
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
export interface DecisionCardProps extends Omit<ComponentProps<"div">, "children"> {
  decisions: readonly Decision[];
  onDecide?: (id: string, answer: DecisionAnswer) => void;
  onLater?: (id: string) => void;
  defaultFolded?: boolean;
  reveal?: number;
  labels?: Partial<DecisionCardLabels>;
}
