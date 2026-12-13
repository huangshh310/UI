import type { ComponentProps, ReactNode } from "react";

export type WorkbenchDetail = { label: string; value: string };
export interface WorkbenchTool {
  id: string;
  name: string;
  logo?: ReactNode;
  scope?: string;
  last?: string;
  when?: string;
  details?: readonly WorkbenchDetail[];
}
export interface WorkbenchFile {
  id: string;
  name: string;
  logo?: ReactNode;
  meta?: string;
  details?: readonly WorkbenchDetail[];
}
export interface WorkbenchStep {
  id: string;
  text?: string;
  at?: string;
  running?: boolean;
}
export interface AgentWorkbenchProps extends Omit<ComponentProps<"section">, "children"> {
  user: { name: string; message: string; photo?: string; avatar?: ReactNode };
  agent: { id: string; name: string; subtitle?: string; details?: readonly WorkbenchDetail[] };
  tools?: readonly WorkbenchTool[];
  files?: readonly WorkbenchFile[];
  steps?: readonly WorkbenchStep[];
  reading?: string;
  done?: boolean;
}
