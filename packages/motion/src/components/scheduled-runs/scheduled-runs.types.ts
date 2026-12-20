import type { ComponentProps } from "react";

export type ScheduledRunsSurface = "clean" | "classic";
export type ScheduledRunsMode = "auto" | "manual";

export interface ScheduledSlot {
  day: number;
  session: number;
}

export interface ScheduledTask {
  id: string;
  title: string;
  usage: number;
  agent?: string;
  detail?: string;
  stats?: string;
  at?: ScheduledSlot;
}

export interface ScheduledPart {
  key: string;
  taskId: string;
  title: string;
  usage: number;
  agent?: string;
  detail?: string;
  stats?: string;
  day: number;
  session: number;
  partIndex: number;
  partCount: number;
  pinned: boolean;
}

export interface ScheduledDay {
  name: string;
  date?: string;
}

export interface ScheduledRunsProps extends Omit<ComponentProps<"div">, "children"> {
  tasks: readonly ScheduledTask[];
  days?: readonly (string | ScheduledDay)[];
  sessions?: readonly string[];
  now?: ScheduledSlot;
  limit?: number;
  minPiece?: number;
  agents?: readonly { name: string }[];
  defaultMode?: ScheduledRunsMode;
  title?: string;
  note?: string;
  onScheduled?: (parts: ScheduledPart[]) => void;
  onPlace?: (task: ScheduledTask, parts: ScheduledPart[]) => void;
  onMove?: (part: ScheduledPart, to: ScheduledSlot) => void;
  surface?: ScheduledRunsSurface;
}
