import type { ComponentProps } from "react";

export type RunStatus = "idle" | "running" | "stopped" | "error" | "done";
export type RunMode = "chat" | "act";
export type RunPermission = "ask" | "edits" | "full";
export type RunControlsSurface = "clean" | "classic";

export interface RunAgent {
  id: string;
  name: string;
}

export interface RunSteer {
  at: number;
  text: string;
}

export interface RunQueueItem {
  id: string;
  text: string;
}

export interface RunControlsProps extends Omit<ComponentProps<"div">, "children"> {
  agent?: RunAgent;
  prompt?: string;
  answer?: string;
  status?: RunStatus;
  steers?: readonly RunSteer[];
  queue?: readonly RunQueueItem[];
  mode?: RunMode;
  defaultMode?: RunMode;
  onModeChange?: (mode: RunMode) => void;
  permission?: RunPermission;
  defaultPermission?: RunPermission;
  onPermissionChange?: (permission: RunPermission) => void;
  context?: number;
  took?: number;
  placeholder?: string;
  surface?: RunControlsSurface;
  onSend?: (text: string) => void;
  onSteer?: (text: string) => void;
  onQueue?: (text: string) => void;
  onUnqueue?: (id: string) => void;
  onStop?: () => void;
  onResume?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
}
