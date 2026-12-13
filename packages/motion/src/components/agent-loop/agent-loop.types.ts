import type { ComponentProps, ReactNode } from "react";

export type LoopStatus = "queued" | "running" | "done" | "failed";

export interface LoopTool {
  name: string;
  description?: string;
  logo?: ReactNode;
}

export interface LoopAgent {
  id?: string;
  name?: string;
  color?: string;
}

export interface LoopStep {
  id: string;
  label: string;
  status: LoopStatus;
  agent?: LoopAgent;
  model?: string;
  logo?: ReactNode;
  summary?: string;
  time?: number;
  tokens?: number;
  progress?: number;
  tools?: LoopTool[];
}

export interface LoopBack {
  id?: string;
  from: string;
  to: string;
  label?: string;
  count?: number;
  reasons?: string[];
}

export interface LoopArtifact {
  id: string;
  title: string;
  kind: "screenshot" | "log";
  step?: string;
  status?: "pass" | "fail" | "pending";
  src?: string;
  preview?: ReactNode;
  lines?: string[];
  meta?: string;
  detail?: string;
  logo?: ReactNode;
}

export type LoopSelection =
  { step: LoopStep } | { loop: LoopBack } | { artifact: LoopArtifact } | null;

export interface AgentLoopProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  steps: LoopStep[];
  loops?: LoopBack[];
  artifacts?: LoopArtifact[];
  activeLoop?: string;
  title?: string;
  subtitle?: string;
  logo?: ReactNode;
  iteration?: number;
  onSelect?: (selection: LoopSelection) => void;
  children?: ReactNode;
  formatTime?: (ms: number) => string;
}
