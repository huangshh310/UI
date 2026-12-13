import type { ComponentProps, ReactNode } from "react";

export interface BeliefSource {
  id: string;
  title: string;
  domain?: string;
  icon?: ReactNode;
  href?: string;
  belief?: number;
  note?: string;
}

export interface BeliefTrailProps extends Omit<ComponentProps<"section">, "children"> {
  sources: readonly BeliefSource[];
  expected?: number;
  prior?: number;
  labels?: { no: string; yes: string };
  agent?: { id: string; name: string; color?: string };
  question?: string;
}
