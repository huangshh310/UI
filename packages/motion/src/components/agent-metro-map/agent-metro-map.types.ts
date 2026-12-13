import type { ComponentProps, ReactNode } from "react";

export type MetroLabelSide = "below" | "above" | "left" | "right";
export type MetroStationStatus = "waiting" | "failed";
export type MetroLineStatus = "running" | "done" | "idle";

export interface MetroTool {
  name: string;
  description?: string;
  logo?: ReactNode;
}

export interface MetroStation {
  id: string;
  label: string;
  col: number;
  row: number;
  labelSide?: MetroLabelSide;
  status?: MetroStationStatus;
  detail?: string;
  tools?: MetroTool[];
  duration?: string;
}

export interface MetroLine {
  id: string;
  name: string;
  stations: string[];
  at?: string;
  status?: MetroLineStatus;
  color?: string;
  model?: string;
  logo?: ReactNode;
}

export type MetroSelection = { station: MetroStation } | { line: MetroLine } | null;

export interface AgentMetroMapProps extends Omit<
  ComponentProps<"section">,
  "children" | "onSelect"
> {
  stations: MetroStation[];
  lines: MetroLine[];
  title?: string;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onSelect?: (selection: MetroSelection) => void;
}
