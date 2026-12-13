import type { ComponentProps, ReactNode } from "react";

type RecapTime = Date | string | number;

export interface RecapEvent {
  id: string;
  at: RecapTime;
  kind: "needs" | "failed" | "done";
  title: string;
  detail?: string;
  logo?: ReactNode;
  count?: number;
  action?: string;
  doneLabel?: string;
}

export interface AgentRecapProps extends Omit<ComponentProps<"section">, "children"> {
  events: readonly RecapEvent[];
  since: RecapTime;
  until?: RecapTime;
  limit?: number;
  replay?: number;
  locale?: string;
  onAction?: (event: RecapEvent, action: "primary" | "review") => void | Promise<unknown>;
  onUndo?: (event: RecapEvent) => void | Promise<unknown>;
  onRedo?: (event: RecapEvent) => void | Promise<unknown>;
}
