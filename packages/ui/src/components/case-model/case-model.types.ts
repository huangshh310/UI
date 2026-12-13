import type { ComponentProps, ReactNode } from "react";

export interface CaseStage {
  id: string;
  label: string;
}
export interface CaseItem extends CaseStage {
  at?: number;
}
export interface CaseMilestone extends CaseStage {
  stage: string;
  entry?: readonly string[];
}
export interface CaseTask extends CaseMilestone {
  kind: "agent" | "person" | "tool";
  by: string;
  agentId?: string;
  color?: string;
  photo?: string;
  logo?: ReactNode;
  optional?: boolean;
  takes?: number;
}
export interface CaseFile {
  id: string;
  name: string;
  detail?: string;
  color?: string;
  stages: readonly CaseStage[];
  items?: readonly CaseItem[];
  tasks: readonly CaseTask[];
  milestones?: readonly CaseMilestone[];
  planned?: readonly string[];
}
export type CaseModelProps = Omit<ComponentProps<"div">, "children" | "color"> & {
  defaultCase?: string;
  onCaseChange?: (id: string) => void;
  autoApprove?: boolean;
  loop?: boolean;
  onApprove?: (id: string) => void;
  onPlan?: (id: string) => void;
} & ({ cases: readonly CaseFile[] } | (Omit<CaseFile, "id"> & { cases?: never }));
