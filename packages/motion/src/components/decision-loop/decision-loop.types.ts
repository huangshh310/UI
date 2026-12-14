import type { ComponentProps, ReactNode } from "react";
interface LoopField {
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
export interface DecisionLoopProps extends Omit<ComponentProps<"div">, "children"> {
  events: readonly LoopEvent[];
  actions: readonly LoopAction[];
  rules?: readonly LoopRule[];
  model?: LoopModel;
  review?: Omit<LoopAction, "id">;
  threshold?: number;
  defaultThreshold?: number;
  onThresholdChange?: (value: number) => void;
  autoPlay?: boolean;
  onRoute?: (event: LoopEvent, to: string) => void;
}
