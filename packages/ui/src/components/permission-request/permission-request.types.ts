import type { ComponentProps, ReactNode } from "react";

export type PermissionRisk = "safe" | "risky" | "destructive";

export type PermissionScope = "once" | "timed" | "always";

export type PermissionRequestSurface = "clean" | "classic";

export interface PermissionAgent {
  name: string;
  model?: string;
  avatar?: ReactNode;
}

export interface PermissionPreviewItem {
  id: string;
  label: string;
  meta?: ReactNode;
  icon?: ReactNode;
}

export interface PermissionDecision {
  allow: boolean;
  scope: PermissionScope;
  at: number;
  until?: number;
}

export interface PermissionRequestProps extends Omit<ComponentProps<"div">, "children"> {
  agent: PermissionAgent;
  action: string;
  target?: string;
  toolIcon?: ReactNode;
  risk?: PermissionRisk;
  reason?: string;
  preview?: readonly PermissionPreviewItem[];
  previewTitle?: string;
  previewLimit?: number;
  scopes?: readonly PermissionScope[];
  scope?: PermissionScope;
  defaultScope?: PermissionScope;
  onScopeChange?: (scope: PermissionScope) => void;
  duration?: number;
  decision?: PermissionDecision | null;
  defaultDecision?: PermissionDecision | null;
  onDecisionChange?: (decision: PermissionDecision | null) => void;
  now?: number;
  surface?: PermissionRequestSurface;
}
