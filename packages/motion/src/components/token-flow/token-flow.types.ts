import type { ComponentProps } from "react";

export type TokenFlowSurface = "clean" | "classic";
export type TokenFlowUnit = "tokens" | "cost";
export type TokenSourceKind = "system" | "user" | "agent" | "tool" | "file" | "memory";
export type TokenOutcomeTone = "delivered" | "retried" | "wasted";

export interface TokenSource {
  id: string;
  label: string;
  kind?: TokenSourceKind;
  color?: string;
}

export interface TokenModel {
  id: string;
  label: string;
  price?: number;
  color?: string;
}

export interface TokenOutcome {
  id: string;
  label: string;
  tone?: TokenOutcomeTone;
  color?: string;
}

export interface TokenLink {
  from: string;
  to: string;
  tokens: number;
  cost?: number;
}

export interface TokenFlowProps extends Omit<ComponentProps<"div">, "children"> {
  sources: readonly TokenSource[];
  models: readonly TokenModel[];
  outcomes: readonly TokenOutcome[];
  links: readonly TokenLink[];
  previous?: { tokens?: number; cost?: number };
  unit?: TokenFlowUnit;
  defaultUnit?: TokenFlowUnit;
  onUnitChange?: (unit: TokenFlowUnit) => void;
  streaming?: boolean;
  title?: string;
  height?: number;
  surface?: TokenFlowSurface;
}
