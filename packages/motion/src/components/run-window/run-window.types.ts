import type { ComponentProps, ReactNode } from "react";

export type RunWindowSurface = "clean" | "classic";

export interface RunWindowAgent {
  id: string;
  name: string;
}

export interface RunWindowProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  range: readonly [number, number];
  start: number;
  end: number;
  now: number;
  onChange?: (start: number, end: number) => void;
  step?: number;
  agent: RunWindowAgent;
  label?: string;
  title?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  surface?: RunWindowSurface;
}
