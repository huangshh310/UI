import type { ComponentProps } from "react";

export type ResponseStreamStatus = "streaming" | "stopped" | "failed" | "done";

export type ResponseStreamSurface = "clean" | "classic";

export type ResponseSteerKind = "steer" | "queued";

export type ResponseFeedback = "up" | "down" | null;

export interface ResponseSteer {
  id: string;
  text: string;
  kind: ResponseSteerKind;
}

export interface ResponseBend {
  at: number;
  text?: string;
}

export interface ResponseAgent {
  id: string;
  name: string;
  color?: string;
}

export interface ResponseMeta {
  tokens?: number;
  ms?: number;
}

export interface ResponseStreamProps extends Omit<
  ComponentProps<"article">,
  "children" | "onCopy"
> {
  text: string;
  status: ResponseStreamStatus;
  error?: string;
  steer?: readonly ResponseSteer[];
  bends?: readonly ResponseBend[];
  agent?: ResponseAgent;
  meta?: ResponseMeta;
  showRate?: boolean;
  surface?: ResponseStreamSurface;
  escToStop?: boolean;
  feedback?: ResponseFeedback;
  onStop?: () => void;
  onContinue?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
  onRemoveSteer?: (id: string) => void;
  onSteer?: (text: string, kind: ResponseSteerKind) => void;
  onCopy?: (text: string) => void;
  onRegenerate?: () => void;
  onFeedback?: (value: ResponseFeedback) => void;
}
