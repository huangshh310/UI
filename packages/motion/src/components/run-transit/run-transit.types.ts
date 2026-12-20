import type { ComponentProps, ReactNode } from "react";

export type RunTransitStatus = "running" | "paused" | "done" | "failed";
export type RunTransitSurface = "clean" | "classic";

export interface RunTransitEndpoint {
  code: string;
  label?: string;
}

export interface RunTransitAgent {
  id: string;
  name: string;
}

export interface RunTransitProps extends Omit<ComponentProps<"div">, "children"> {
  from: RunTransitEndpoint;
  to: RunTransitEndpoint;
  progress: number;
  eta?: number;
  took?: number;
  status?: RunTransitStatus;
  agent: RunTransitAgent;
  title?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  surface?: RunTransitSurface;
}
