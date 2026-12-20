import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AutonomyLevel = 0 | 1 | 2;

export type AgentActionRisk = "safe" | "risky" | "destructive";

export interface AutonomyDialItem {
  id: string;
  label: string;
  detail?: string;
  risk: AgentActionRisk;
  icon?: ReactNode;
}

export type AgentAction = AutonomyDialItem;

export type AutonomyDialData = readonly AutonomyDialItem[];

export interface AutonomyDialLabels extends DataStateLabels {
  title: string;
  subtitle: string;
  levelGroup: string;
  levelAlwaysAsk: string;
  levelAlwaysAskDesc: string;
  levelAskRisky: string;
  levelAskRiskyDesc: string;
  levelFullAuto: string;
  levelFullAutoDesc: string;
  autoHeading: string;
  autoEmpty: string;
  askHeading: string;
  askEmpty: string;
  riskRisky: string;
  riskDestructive: string;
  pinAction: (label: string) => string;
  unpinAction: (label: string) => string;
  summary: (levelLabel: string, autoCount: number, askCount: number) => string;
}

export interface AutonomyDialBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  level?: AutonomyLevel;
  defaultLevel?: AutonomyLevel;
  onLevelChange?: (level: AutonomyLevel) => void;
  pinned?: readonly string[];
  defaultPinned?: readonly string[];
  onPinnedChange?: (pinned: string[]) => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  labels?: Partial<AutonomyDialLabels>;
}

export type AutonomyDialProps<TSource = AutonomyDialData> = AutonomyDialBaseProps &
  DataSourceProps<AutonomyDialData, TSource>;
