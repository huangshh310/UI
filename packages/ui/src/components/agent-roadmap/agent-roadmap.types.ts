import type { ComponentProps, ReactNode } from "react";

export type RoadmapHealth = "on-track" | "at-risk" | "off-track" | "waiting" | "done";

export interface RoadmapLane {
  id: string;
  name: string;
  agent: { id: string; name: string; color?: string };
  start: string;
  target: string;
  projected?: string;
  progress: number;
  progressLabel?: string;
  history?: readonly number[];
  health?: RoadmapHealth;
  status?: string;
  working?: boolean;
  needs?: { text: string; action: string };
  after?: string | readonly string[];
  milestones?: readonly { date: string; label: string }[];
  icon?: ReactNode;
}

export interface AgentRoadmapProps extends Omit<ComponentProps<"div">, "children"> {
  lanes: readonly RoadmapLane[];
  from?: string;
  to?: string;
  today?: string;
  onAction?: (lane: RoadmapLane) => void;
  onOpen?: (lane: RoadmapLane) => void;
}
