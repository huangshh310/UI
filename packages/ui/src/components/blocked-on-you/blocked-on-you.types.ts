import type { ComponentProps } from "react";

export interface BlockedAgent {
  id: string;
  name: string;
  color?: string;
}

export interface BlockedSpan {
  id: string;
  agent: string;
  kind: "work" | "wait";
  title: string;
  start: number | Date;
  end?: number | Date;
  ask?: string;
}

export interface BlockedOnYouProps extends Omit<ComponentProps<"section">, "children"> {
  agents: readonly BlockedAgent[];
  spans: readonly BlockedSpan[];
  now?: number | Date;
  from?: number | Date;
  to?: number | Date;
  formatTime?: (time: number) => string;
  onResolve?: (span: BlockedSpan) => void;
}
