import type { ComponentProps } from "react";

export type RunningTaskState = "running" | "needs-you" | "paused" | "done";

export type RunningNowSurface = "clean" | "classic";

export type RunningNowAlign = "start" | "end";

export interface RunningTask {
  id: string;
  title: string;
  step: string;
  done: number;
  total: number;
  state: RunningTaskState;
}

export interface RunningNowLabels {
  heading?: string;
  running?: string;
  needsYou?: string;
  paused?: string;
  done?: string;
  idle?: string;
  open?: string;
  openAll?: string;
  pauseAction?: string;
  resumeAction?: string;
}

export interface RunningNowProps extends Omit<ComponentProps<"div">, "children" | "onPause"> {
  tasks: readonly RunningTask[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onOpen?: (id: string) => void;
  onOpenAll?: () => void;
  align?: RunningNowAlign;
  surface?: RunningNowSurface;
  labels?: RunningNowLabels;
}
